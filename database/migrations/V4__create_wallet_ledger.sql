CREATE TYPE ledger_type AS ENUM ('credit', 'debit');

CREATE TABLE wallet_ledger (
    ledger_id         VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id           VARCHAR(36) NOT NULL REFERENCES users(user_id),
    amount_mb         BIGINT NOT NULL,
    type              ledger_type NOT NULL,
    mno_id            VARCHAR(36),
    session_id        VARCHAR(36),
    idempotency_key   VARCHAR(36) NOT NULL,
    created_at        TIMESTAMP NOT NULL DEFAULT NOW()
);

-- This is what prevents double deductions
CREATE UNIQUE INDEX idx_ledger_idempotency ON wallet_ledger(idempotency_key);

-- This makes looking up a user's transaction history fast
CREATE INDEX idx_ledger_user_created ON wallet_ledger(user_id, created_at DESC);
