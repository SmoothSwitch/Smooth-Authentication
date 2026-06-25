CREATE TYPE time_slot AS ENUM ('morning', 'afternoon', 'evening', 'night');

CREATE TABLE geo_network_scores (
    geo_cell_id     VARCHAR(20) NOT NULL,   -- H3 hexagonal grid cell ID
    mno_id          VARCHAR(36) NOT NULL REFERENCES mno_pools(mno_id),
    avg_score_30d   DECIMAL(5,2),
    avg_score_7d    DECIMAL(5,2),
    sample_count    INTEGER DEFAULT 0,
    time_slot       time_slot NOT NULL,
    last_updated    TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (geo_cell_id, mno_id, time_slot)
);

CREATE INDEX idx_geo_cell_mno_slot ON geo_network_scores(geo_cell_id, mno_id, time_slot);
