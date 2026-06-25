CREATE TABLE audit_log (
    log_id          VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id         VARCHAR(36),
    action          VARCHAR(100) NOT NULL,
    entity_type     VARCHAR(50),
    entity_id       VARCHAR(36),
    old_value       JSONB,
    new_value       JSONB,
    ip_address      INET,
    hmac_signature  TEXT NOT NULL,          -- tamper-proof signature
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- BRIN index is very efficient for append-only tables ordered by time
CREATE INDEX idx_audit_user_created ON audit_log(user_id, created_at DESC);
CREATE INDEX idx_audit_created_brin ON audit_log USING BRIN (created_at);

-- Prevent anyone from updating or deleting audit records
-- Run this as a superuser
CREATE RULE no_update_audit AS ON UPDATE TO audit_log DO INSTEAD NOTHING;
CREATE RULE no_delete_audit AS ON DELETE TO audit_log DO INSTEAD NOTHING;
