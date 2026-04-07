-- ============================================================
-- AI Debate System — PostgreSQL Schema
-- Run this in psql after creating the database
-- ============================================================

-- Create the database & user (run as postgres superuser):
-- CREATE USER debate_user WITH PASSWORD 'debate_pass';
-- CREATE DATABASE debate_db OWNER debate_user;
-- \c debate_db

-- ── Users ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id               SERIAL PRIMARY KEY,
    username         VARCHAR(50)  UNIQUE NOT NULL,
    email            VARCHAR(120) UNIQUE NOT NULL,
    hashed_password  VARCHAR(255) NOT NULL,
    is_active        BOOLEAN DEFAULT TRUE,
    created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── Debates ───────────────────────────────────────────────
CREATE TYPE category_enum AS ENUM ('general', 'knowledge', 'political');

CREATE TABLE IF NOT EXISTS debates (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    topic         VARCHAR(500) NOT NULL,
    category      category_enum DEFAULT 'general',
    duration_mins INTEGER DEFAULT 15,
    who_starts    VARCHAR(10) DEFAULT 'user',
    status        VARCHAR(20) DEFAULT 'active',
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    ended_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_debates_user_id ON debates(user_id);

-- ── Messages ──────────────────────────────────────────────
CREATE TYPE sender_enum AS ENUM ('user', 'ai');

CREATE TABLE IF NOT EXISTS messages (
    id         SERIAL PRIMARY KEY,
    debate_id  INTEGER NOT NULL REFERENCES debates(id) ON DELETE CASCADE,
    sender     sender_enum NOT NULL,
    content    TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_debate_id ON messages(debate_id);

-- ── Results ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS results (
    id                 SERIAL PRIMARY KEY,
    debate_id          INTEGER NOT NULL UNIQUE REFERENCES debates(id) ON DELETE CASCADE,
    summary            TEXT,
    argument_analysis  TEXT,
    user_score         FLOAT,
    ai_score           FLOAT,
    feedback           TEXT,
    winner             VARCHAR(10),
    created_at         TIMESTAMPTZ DEFAULT NOW()
);

-- ── Verification ──────────────────────────────────────────
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public';
