-- FloriLAN Core: Software Integrations & Configurations
CREATE TABLE IF NOT EXISTS software_integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  software_id TEXT NOT NULL,
  software_name TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(software_id)
);

-- Field definitions for each software (metadata for form rendering)
CREATE TABLE IF NOT EXISTS software_config_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  software_id TEXT NOT NULL UNIQUE REFERENCES software_integrations(software_id) ON DELETE CASCADE,
  fields JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_software_enabled ON software_integrations(enabled);
CREATE INDEX IF NOT EXISTS idx_software_updated ON software_integrations(updated_at DESC);
