-- FloriLAN Core: Users & Roles
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ms365_id TEXT UNIQUE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  password_hash TEXT,  -- NULL for MS365-only accounts
  roles TEXT[] NOT NULL DEFAULT ARRAY['mitglied'],
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_demo BOOLEAN NOT NULL DEFAULT false,
  -- Directory sync fields
  sync_source TEXT DEFAULT 'local',        -- 'local' | 'microsoft' | 'google'
  sync_provider_id TEXT,                   -- SSO provider id that owns this user
  sync_external_id TEXT,                   -- external directory object id
  sync_last_seen TIMESTAMPTZ,              -- last time this user appeared in a sync
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent column additions for existing installations
ALTER TABLE users ADD COLUMN IF NOT EXISTS sync_source TEXT DEFAULT 'local';
ALTER TABLE users ADD COLUMN IF NOT EXISTS sync_provider_id TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS sync_external_id TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS sync_last_seen TIMESTAMPTZ;

-- Directory sync log
CREATE TABLE IF NOT EXISTS directory_sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id TEXT NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'running',  -- 'running' | 'success' | 'error'
  users_added INTEGER DEFAULT 0,
  users_updated INTEGER DEFAULT 0,
  users_deactivated INTEGER DEFAULT 0,
  error_message TEXT
);

CREATE INDEX IF NOT EXISTS idx_directory_sync_log_provider ON directory_sync_log(provider_id);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_ms365_id ON users(ms365_id);

-- Refresh tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash);
