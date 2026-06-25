CREATE TABLE outbox (
    id              BIGSERIAL PRIMARY KEY,
    event_type      VARCHAR(100) NOT NULL,
    payload_json    TEXT NOT NULL,
    sent            BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT NOW(),
    sent_at         TIMESTAMP NULL
);

-- Only index unsent entries — the poller only needs these
CREATE INDEX idx_outbox_unsent ON outbox(sent, created_at) WHERE sent = FALSE;
