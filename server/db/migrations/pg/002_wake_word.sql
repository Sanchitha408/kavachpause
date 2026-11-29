-- 002_wake_word (Postgres)
ALTER TABLE settings ADD COLUMN IF NOT EXISTS wake_word INTEGER NOT NULL DEFAULT 0;
