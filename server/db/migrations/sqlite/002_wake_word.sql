-- 002_wake_word (SQLite)
ALTER TABLE settings ADD COLUMN wake_word INTEGER NOT NULL DEFAULT 0;
