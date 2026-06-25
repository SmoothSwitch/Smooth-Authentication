CREATE TABLE oem_configs (
    device_brand            VARCHAR(50) PRIMARY KEY,
    battery_intent_paths    JSONB,
    node_text_patterns      JSONB,
    background_kill_level   INTEGER DEFAULT 1,
    last_synced             TIMESTAMP DEFAULT NOW()
);

-- Seed common Nigerian phone brands
INSERT INTO oem_configs (device_brand, background_kill_level) VALUES
    ('Tecno',   3),
    ('Infinix', 3),
    ('Itel',    2),
    ('Samsung', 1),
    ('Apple',   1);
