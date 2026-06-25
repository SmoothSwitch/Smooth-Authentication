CREATE TABLE network_sessions (
    session_id      VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL REFERENCES users(user_id),
    sim_id          VARCHAR(36) REFERENCES sims(sim_id),
    imsi            TEXT,
    carrier         VARCHAR(50),
    start_time      TIMESTAMP NOT NULL DEFAULT NOW(),
    end_time        TIMESTAMP NULL,         -- NULL means session is still active
    bytes_used      BIGINT DEFAULT 0
);

CREATE INDEX idx_sessions_user_start ON network_sessions(user_id, start_time DESC);

-- Partial index — only indexes ACTIVE sessions (where end_time IS NULL)
-- This makes the NIE's active session lookups very fast
CREATE INDEX idx_sessions_active ON network_sessions(user_id)
    WHERE end_time IS NULL;

