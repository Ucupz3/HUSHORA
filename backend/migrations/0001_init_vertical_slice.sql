-- 0001_init_vertical_slice.sql
-- PostgreSQL 16+ schema untuk Vertical Slice Unsaid

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. AKUN, PREFERENSI, & SESI
-- ============================================================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           TEXT NOT NULL UNIQUE,
    password_hash   TEXT NOT NULL,
    name            VARCHAR(60) NOT NULL,
    username        VARCHAR(30) NOT NULL UNIQUE,
    avatar_url      TEXT NOT NULL DEFAULT '',
    bio             VARCHAR(160) NOT NULL DEFAULT '',
    interests       TEXT[] NOT NULL DEFAULT '{}',
    verified        BOOLEAN NOT NULL DEFAULT FALSE,
    role            VARCHAR(20) NOT NULL DEFAULT 'member'
                    CHECK (role IN ('member', 'moderator', 'admin')),
    status          VARCHAR(20) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'suspended', 'deleted')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT username_format_chk CHECK (username ~ '^[A-Za-z0-9._]{3,30}$')
);

CREATE INDEX idx_users_username_lower ON users (LOWER(username));

CREATE TABLE user_preferences (
    user_id                 UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    language                VARCHAR(5) NOT NULL DEFAULT 'id' CHECK (language IN ('id', 'en')),
    primary_color           VARCHAR(24) NOT NULL DEFAULT 'coral',
    reading_size            VARCHAR(16) NOT NULL DEFAULT 'Standar',
    reading_custom_size     SMALLINT NOT NULL DEFAULT 18 CHECK (reading_custom_size BETWEEN 14 AND 28),
    default_post_anonymous  BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash      TEXT NOT NULL UNIQUE,
    csrf_token      TEXT NOT NULL,
    user_agent      TEXT,
    ip_address      INET,
    expires_at      TIMESTAMPTZ NOT NULL,
    revoked_at      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_user_active ON sessions (user_id, expires_at) WHERE revoked_at IS NULL;

-- ============================================================================
-- 2. RELASI SOSIAL & MODERASI PENGGUNA
-- ============================================================================
CREATE TABLE follows (
    follower_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (follower_id, followed_id),
    CONSTRAINT follows_no_self_chk CHECK (follower_id <> followed_id)
);

CREATE INDEX idx_follows_followed ON follows (followed_id, created_at DESC);

CREATE TABLE blocks (
    blocker_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (blocker_id, blocked_id),
    CONSTRAINT blocks_no_self_chk CHECK (blocker_id <> blocked_id)
);

CREATE INDEX idx_blocks_blocked ON blocks (blocked_id);

CREATE TABLE mutes (
    muter_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    muted_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (muter_id, muted_id),
    CONSTRAINT mutes_no_self_chk CHECK (muter_id <> muted_id)
);

-- ============================================================================
-- 3. CERITA (POSTS), MEDIA, POLLING, & BALASAN
-- ============================================================================
CREATE TABLE posts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    community_id    UUID NULL,
    content         VARCHAR(1000) NOT NULL DEFAULT '',
    topic           VARCHAR(50) NOT NULL DEFAULT 'cerita',
    is_anonymous    BOOLEAN NOT NULL DEFAULT FALSE,
    music_id        VARCHAR(64) NULL,
    likes_count     INTEGER NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
    replies_count   INTEGER NOT NULL DEFAULT 0 CHECK (replies_count >= 0),
    reposts_count   INTEGER NOT NULL DEFAULT 0 CHECK (reposts_count >= 0),
    pinned          BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at      TIMESTAMPTZ NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indeks utama cursor pagination feed kronologis & profil
CREATE INDEX idx_posts_feed_cursor ON posts (created_at DESC, id DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_posts_author_cursor ON posts (author_id, created_at DESC, id DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_posts_topic_cursor ON posts (topic, created_at DESC, id DESC) WHERE deleted_at IS NULL;

CREATE TABLE post_media (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id         UUID NULL REFERENCES posts(id) ON DELETE CASCADE,
    owner_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    object_key      TEXT NOT NULL UNIQUE,
    public_url      TEXT NOT NULL,
    mime_type       VARCHAR(64) NOT NULL,
    byte_size       INTEGER NOT NULL CHECK (byte_size > 0 AND byte_size <= 4194304),
    alt_text        VARCHAR(240) NOT NULL DEFAULT 'Gambar yang dibagikan',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_post_media_post ON post_media (post_id);

CREATE TABLE polls (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id         UUID NOT NULL UNIQUE REFERENCES posts(id) ON DELETE CASCADE,
    question        VARCHAR(200) NOT NULL,
    closes_at       TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE poll_options (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poll_id         UUID NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    position        SMALLINT NOT NULL CHECK (position BETWEEN 0 AND 3),
    label           VARCHAR(80) NOT NULL,
    votes_count     INTEGER NOT NULL DEFAULT 0 CHECK (votes_count >= 0),
    UNIQUE (poll_id, position)
);

CREATE TABLE poll_votes (
    poll_id         UUID NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    option_id       UUID NOT NULL REFERENCES poll_options(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (poll_id, user_id)
);

CREATE TABLE replies (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id         UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    author_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id       UUID NULL REFERENCES replies(id) ON DELETE CASCADE,
    content         VARCHAR(1000) NOT NULL CHECK (LENGTH(TRIM(content)) > 0),
    is_anonymous    BOOLEAN NOT NULL DEFAULT FALSE,
    likes_count     INTEGER NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
    deleted_at      TIMESTAMPTZ NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_replies_post_chronological ON replies (post_id, created_at ASC, id ASC) WHERE deleted_at IS NULL;

-- ============================================================================
-- 4. INTERAKSI (REAKSI, REPOST, KOLEKSI TERSIMPAN)
-- ============================================================================
CREATE TABLE reactions (
    post_id         UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE reposts (
    post_id         UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE bookmark_collections (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(40) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, name)
);

CREATE TABLE bookmarks (
    collection_id   UUID NOT NULL REFERENCES bookmark_collections(id) ON DELETE CASCADE,
    post_id         UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (collection_id, post_id)
);

CREATE INDEX idx_bookmarks_user_post ON bookmarks (user_id, post_id);

-- ============================================================================
-- 5. LAPORAN & AUDIT MODERASI
-- ============================================================================
CREATE TABLE reports (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type     VARCHAR(16) NOT NULL CHECK (target_type IN ('post', 'reply', 'user')),
    target_id       UUID NOT NULL,
    reason          VARCHAR(40) NOT NULL,
    details         VARCHAR(500) NOT NULL DEFAULT '',
    status          VARCHAR(20) NOT NULL DEFAULT 'open'
                    CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
    resolved_by     UUID NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ NULL
);

CREATE INDEX idx_reports_status_created ON reports (status, created_at ASC);

CREATE TABLE audit_events (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id        UUID NULL REFERENCES users(id) ON DELETE SET NULL,
    action          VARCHAR(64) NOT NULL,
    target_type     VARCHAR(24) NOT NULL,
    target_id       UUID NOT NULL,
    metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);