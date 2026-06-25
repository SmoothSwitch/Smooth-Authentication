CREATE TABLE wallet (
    user_id         VARCHAR(36) PRIMARY KEY REFERENCES users(user_id),
    balance_mb      BIGINT NOT NULL DEFAULT 0,
    updated_at      TIMESTAMP DEFAULT NOW()
);
