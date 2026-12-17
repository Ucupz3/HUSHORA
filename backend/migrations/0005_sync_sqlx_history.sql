-- Supabase MCP tracks migrations in its own history table. Seed SQLx's ledger
-- for migrations already applied through Supabase so backend startup skips
-- their non-idempotent CREATE TABLE statements.
CREATE TABLE IF NOT EXISTS _sqlx_migrations (
    version BIGINT PRIMARY KEY,
    description TEXT NOT NULL,
    installed_on TIMESTAMPTZ NOT NULL DEFAULT now(),
    success BOOLEAN NOT NULL,
    checksum BYTEA NOT NULL,
    execution_time BIGINT NOT NULL
);

INSERT INTO _sqlx_migrations (version, description, success, checksum, execution_time)
VALUES
    (1, 'init vertical slice', TRUE, decode('d199ebc0b585d5507987e44bec3ca70d0f2e5540ee3935ac76287967a88b2414f793b37723fa00880a37be112d9a5fc8', 'hex'), 0),
    (2, 'stage3 communities notifications', TRUE, decode('333e1482f5fd615865d1c0e03763613061baa207a3240dda314809a3ff210788942bbba52eeb82120ceeb88f987495a2', 'hex'), 0),
    (3, 'lock public data', TRUE, decode('22b12aa806dafaef86b72a234b21cc9c3b01ede6f16efb9c147aa48f5b94579353c86b5ccfc3a33c573d9ace2988626d', 'hex'), 0),
    (4, 'unsaid media bucket', TRUE, decode('69c85daf92538e63ea24dcec9cc308555e5f3a537aba59bd202fe10718437ad687bfe0939d45980d850f7a1b07a81950', 'hex'), 0)
ON CONFLICT (version) DO NOTHING;
