-- 0002_stage3_communities_notifications.sql
-- Tabel Komunitas, Keanggotaan, & Notifikasi/Aktivitas

CREATE TABLE IF NOT EXISTS communities (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(40) NOT NULL UNIQUE,
    slug            VARCHAR(60) NOT NULL UNIQUE,
    description     VARCHAR(180) NOT NULL DEFAULT '',
    topic           VARCHAR(50) NOT NULL DEFAULT 'cerita',
    icon            VARCHAR(32) NOT NULL DEFAULT 'message',
    color           VARCHAR(24) NOT NULL DEFAULT 'coral',
    cover           VARCHAR(32) NOT NULL DEFAULT 'motif-orbit',
    creator_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    members_count   INTEGER NOT NULL DEFAULT 1 CHECK (members_count >= 0),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_communities_slug ON communities (slug);

CREATE TABLE IF NOT EXISTS community_memberships (
    community_id    UUID NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role            VARCHAR(16) NOT NULL DEFAULT 'member'
                    CHECK (role IN ('member', 'moderator', 'owner')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (community_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_community_memberships_user ON community_memberships (user_id);

DO $$ BEGIN IF NOT EXISTS ( SELECT 1 FROM pg_constraint WHERE conname = 'posts_community_id_fkey' ) THEN ALTER TABLE posts ADD CONSTRAINT posts_community_id_fkey FOREIGN KEY (community_id) REFERENCES communities(id) ON DELETE SET NULL; END IF; END $$;

CREATE INDEX IF NOT EXISTS idx_posts_community_cursor
    ON posts (community_id, created_at DESC, id DESC)
    WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    actor_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind            VARCHAR(20) NOT NULL
                    CHECK (kind IN ('like', 'reply', 'follow', 'repost', 'mention', 'community')),
    post_id         UUID NULL REFERENCES posts(id) ON DELETE CASCADE,
    text            VARCHAR(240) NULL,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient
    ON notifications (recipient_id, created_at DESC);