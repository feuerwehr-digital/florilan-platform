-- FloriLAN Core: Module setup state
ALTER TABLE modules
  ADD COLUMN IF NOT EXISTS setup_completed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS setup_completed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS setup_data JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE modules
SET setup_completed = false,
    setup_completed_at = NULL,
    setup_data = '{}'::jsonb
WHERE is_core = false;
