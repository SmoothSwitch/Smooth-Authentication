CREATE TABLE token_blocklist (
    jti             VARCHAR(36) PRIMARY KEY,    -- JWT unique ID
    user_id         VARCHAR(36) NOT NULL,
    expires_at      TIMESTAMP NOT NULL,
    revoked_at      TIMESTAMP DEFAULT NOW()
);

-- Clean up expired entries with this index
CREATE INDEX idx_blocklist_expires ON token_blocklist(expires_at);
