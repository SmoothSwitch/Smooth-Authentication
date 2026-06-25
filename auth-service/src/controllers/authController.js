const authService = require('../services/authService');

const register = async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    if (!email || !phone || !password) {
      return res.status(400).json({ error: 'Email, phone, and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    const result = await authService.registerUser({ email, phone, password });
    res.status(201).json({
      user_id: result.userId,
      totp_setup_url: result.totpSetupUrl,
      message: 'Registration successful.'
    });
  } catch (error) {
    if (error.message === 'EMAIL_OR_PHONE_ALREADY_EXISTS') {
      return res.status(409).json({ error: 'An account with this email or phone already exists' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const result = await authService.loginUser({ email, password });
    res.status(200).json({
      mfa_token: result.mfaToken,
      message: 'Credentials valid. Please complete 2FA verification.'
    });
  } catch (error) {
    if (error.message === 'INVALID_CREDENTIALS') {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (error.message === 'ACCOUNT_LOCKED') {
      return res.status(429).json({ error: 'Account locked. Try again in 30 minutes.' });
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

const verifyTwoFactor = async (req, res) => {
  try {
    const { mfa_token, totp_code } = req.body;
    if (!mfa_token || !totp_code) {
      return res.status(400).json({ error: 'mfa_token and totp_code are required' });
    }
    const result = await authService.verifyTwoFactor({
      mfaToken: mfa_token,
      totpCode: totp_code
    });
    res.status(200).json({
      access_token: result.accessToken,
      refresh_token: result.refreshToken,
      token_type: 'Bearer',
      expires_in: 900
    });
  } catch (error) {
    if (error.message === 'MFA_TOKEN_EXPIRED') {
      return res.status(401).json({ error: 'MFA token expired. Please log in again.' });
    }
    if (error.message === 'INVALID_TOTP_CODE') {
      return res.status(401).json({ error: 'Invalid 2FA code. Please try again.' });
    }
    console.error('2FA error:', error);
    res.status(500).json({ error: '2FA verification failed.' });
  }
};

const logout = async (req, res) => {
  try {
    const { user_id, refresh_token } = req.body;
    if (!user_id || !refresh_token) {
      return res.status(400).json({ error: 'user_id and refresh_token are required' });
    }
    await authService.logoutUser({ userId: user_id, refreshToken: refresh_token });
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
};

module.exports = { register, login, verifyTwoFactor, logout };
