-- Add duration_mins column if missing
ALTER TABLE debates ADD COLUMN duration_mins INTEGER DEFAULT 15;

-- Backfill existing debates
UPDATE debates SET duration_mins = 3 WHERE duration_mins IS NULL;

-- Verify
PRAGMA table_info(debates);
