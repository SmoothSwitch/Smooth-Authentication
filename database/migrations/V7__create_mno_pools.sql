CREATE TYPE mno_status AS ENUM ('active', 'inactive', 'suspended');

CREATE TABLE mno_pools (
    mno_id                  VARCHAR(36) PRIMARY KEY,
    carrier_name            VARCHAR(50) NOT NULL,
    total_capacity_mb       BIGINT NOT NULL,
    current_balance_mb      BIGINT NOT NULL,
    alert_threshold_pct     INTEGER DEFAULT 20,
    cost_per_mb             DECIMAL(10,6) NOT NULL,
    priority_rank           INTEGER NOT NULL,
    status                  mno_status DEFAULT 'active'
);

-- Only index active pools — this is what the NIE queries constantly
CREATE INDEX idx_pool_status ON mno_pools(status) WHERE status = 'active';

-- Seed initial data for Nigerian carriers
INSERT INTO mno_pools (mno_id, carrier_name, total_capacity_mb, current_balance_mb, cost_per_mb, priority_rank)
VALUES
    ('mno-mtn',     'MTN',     10000000, 10000000, 0.000050, 1),
    ('mno-airtel',  'Airtel',  8000000,  8000000,  0.000045, 2),
    ('mno-glo',     'Glo',     6000000,  6000000,  0.000040, 3),
    ('mno-9mobile', '9mobile', 4000000,  4000000,  0.000035, 4);
