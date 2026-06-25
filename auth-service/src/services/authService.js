const argon2 = require('argon2');
const speakeasy = require('speakeasy');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid'); 
const pool = require('../models/db');
const redis = require('../utils/redis');
const newId = uuidv4();
console.log('Generated UUID:', newId);
if (!newId) throw new Error('Failed to generate UUID');

// ── REGISTRATION ─────────────────────────────────────────────────
const registerUser = async ({ email, phone, password }) => {

  // Check if user already exists
  const existing = await pool.query(
    'SELECT user_id FROM users WHERE email = $1 OR phone = $2',
    [email, phone]
  );
  if (existing.rows.length > 0) {
    throw new Error('EMAIL_OR_PHONE_ALREADY_EXISTS');
  }

  // Hash the password using Argon2id
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  // Generate TOTP secret for authenticator app
  const totpSecret = speakeasy.generateSecret({
    length: 20,
    name: `SmoothSwitch (${email})`,
  });

  // Save user to database
  const userId = uuidv4();
  await pool.query(
    `INSERT INTO users (user_id, email, phone, password_hash, totp_secret, created_at)
     VALUES ($1, $2, $3, $4, $5, NOW())`,
    [userId, email, phone, passwordHash, totpSecret.base32]
  );

  return {
    userId,
    totpSetupUrl: totpSecret.otpauth_url,
  };
};

// ── LOGIN ─────────────────────────────────────────────────────────
const loginUser = async ({ email, password }) => {

  // Check if account is locked out
  const lockKey = `lockout:${email}`;
  const isLocked = await redis.get(lockKey);
  if (isLocked) {
    throw new Error('ACCOUNT_LOCKED');
  }

  // Find the user
  const result = await pool.query(
    'SELECT user_id, password_hash FROM users WHERE email = $1 AND deleted_at IS NULL',
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const user = result.rows[0];

  // Compare password against stored hash
  const passwordValid = await argon2.verify(user.password_hash, password);

  if (!passwordValid) {
    // Track failed attempts
    const failKey = `failures:${email}`;
    const failures = await redis.incr(failKey);
    await redis.expire(failKey, 900); // 15 minute window

    if (failures >= 5) {
      // Lock for 30 minutes
      await redis.set(lockKey, '1', 'EX', 1800);
      await redis.del(failKey);
      throw new Error('ACCOUNT_LOCKED');
    }

    throw new Error('INVALID_CREDENTIALS');
  }

  // Clear failed attempts on successful login
  await redis.del(`failures:${email}`);

  // Issue a temporary MFA token valid for 5 minutes
  const mfaToken = uuidv4();
  await redis.set(`mfa:${mfaToken}`, user.user_id, 'EX', 300);

  return { mfaToken };
};

// ── VERIFY 2FA ────────────────────────────────────────────────────
const verifyTwoFactor = async ({ mfaToken, totpCode }) => {

  // Look up user from the MFA token
  const userId = await redis.get(`mfa:${mfaToken}`);
  if (!userId) {
    throw new Error('MFA_TOKEN_EXPIRED');
  }

  // Get the user's TOTP secret
  const result = await pool.query(
    'SELECT totp_secret FROM users WHERE user_id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new Error('USER_NOT_FOUND');
  }

  const { totp_secret } = result.rows[0];

  // Validate the 6-digit code
  const isValid = speakeasy.totp.verify({
    secret: totp_secret,
    encoding: 'base32',
    token: totpCode,
    window: 1,
  });

  if (!isValid) {
    throw new Error('INVALID_TOTP_CODE');
  }

  // Delete the temporary MFA token
  await redis.del(`mfa:${mfaToken}`);

  // Issue JWT tokens
  const accessJti = uuidv4();
  const refreshJti = uuidv4();

  const accessToken = jwt.sign(
    {
      sub: userId,
      jti: accessJti,
      iss: 'smooth-switch',
      scopes: ['wallet:read', 'wallet:write', 'network:read', 'sim:manage'],
    },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    {
      sub: userId,
      jti: refreshJti,
      iss: 'smooth-switch',
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  // Track active session
  await redis.sadd(`sessions:${userId}`, refreshJti);
  const sessionCount = await redis.scard(`sessions:${userId}`);

  // If more than 5 active sessions, remove the oldest one
  if (sessionCount > 5) {
    const oldest = await redis.spop(`sessions:${userId}`);
    if (oldest) {
      await redis.set(`blocklist:${oldest}`, '1', 'EX', 604800);
    }
  }

  return { accessToken, refreshToken };
};

// ── LOGOUT ────────────────────────────────────────────────────────
const logoutUser = async ({ userId, refreshToken }) => {
  const jwt = require('jsonwebtoken');

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Add token to blocklist
    await redis.set(`blocklist:${decoded.jti}`, '1', 'EX', 604800);

    // Remove from active sessions
    await redis.srem(`sessions:${userId}`, decoded.jti);

  } catch (error) {
    // Token already invalid — that is fine
  }
};

module.exports = { registerUser, loginUser, verifyTwoFactor, logoutUser };
