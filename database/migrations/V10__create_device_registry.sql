CREATE TABLE device_registry (
    device_id       VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL REFERENCES users(user_id),
    device_token    TEXT,                   -- FCM or APNs token for push notifications
    platform        VARCHAR(10),            -- 'android' or 'ios'
    device_name     VARCHAR(100),
    trusted         BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT NOW(),
    last_seen       TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_device_user ON device_registry(user_id);
