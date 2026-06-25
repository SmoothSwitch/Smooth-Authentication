CREATE TYPE sim_profile_type AS ENUM ('physical', 'eSIM');
CREATE TYPE sim_status AS ENUM ('active', 'inactive', 'suspended');

CREATE TABLE sims (
    sim_id          VARCHAR(36) PRIMARY KEY,
    user_id         VARCHAR(36) NOT NULL REFERENCES users(user_id),
    imsi            TEXT NOT NULL,          -- stored encrypted
    iccid           VARCHAR(22),
    carrier         VARCHAR(50) NOT NULL,
    profile_type    sim_profile_type NOT NULL,
    status          sim_status DEFAULT 'inactive',
    installed_at    TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_sims_user ON sims(user_id);
CREATE UNIQUE INDEX idx_sims_imsi ON sims(imsi);
