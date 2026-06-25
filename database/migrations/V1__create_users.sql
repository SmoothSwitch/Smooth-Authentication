CREATE TABLE users (
    user_id         VARCHAR(36) PRIMARY KEY,
    email           VARCHAR(255) NOT NULL,
    phone           TEXT NOT NULL,          -- stored encrypted
    password_hash   TEXT NOT NULL,
    totp_secret     TEXT NOT NULL,          -- stored encrypted
    kyc_status      VARCHAR(20) DEFAULT 'pending',
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMP NULL          -- NULL means account is active
);

-- These indexes make lookups by email and phone fast
CREATE UNIQUE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX idx_users_phone ON users(phone) WHERE deleted_at IS NULL;
