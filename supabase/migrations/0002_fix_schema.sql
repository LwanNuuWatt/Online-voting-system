-- Fix events table schema to match application logic
ALTER TABLE events RENAME COLUMN name TO title;
ALTER TABLE events DROP COLUMN IF EXISTS event_date;
ALTER TABLE events ADD COLUMN IF NOT EXISTS start_date TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE events ADD COLUMN IF NOT EXISTS end_date TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 day');
