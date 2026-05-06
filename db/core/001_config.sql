-- FloriLAN Core: System Configuration
CREATE TABLE IF NOT EXISTS config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Default configuration
INSERT INTO config (key, value) VALUES
  ('organization_name', '"Meine Feuerwehr"'),
  ('organization_short', '"FF"'),
  ('primary_color', '"#CC0000"'),
  ('logo_url', '"https://feuerwehr-ebenhausen-schaeftlarn.de/assets/images/a/logoffwe-aefc7142.svg"'),
  ('setup_complete', 'false'),
  ('demo_instance', 'false'),
  ('installed_at', ('"' || NOW() || '"')::jsonb),
  ('version', '"1.0.0"'),
  ('domains', '{"public":"","intern":"","admin":"","geraetewart":"","verwaltung":"","kleiderwart":"","atemschutz":""}'),
  ('integrations', '{"sybos":{"enabled":false,"apiUrl":"","apiToken":""},"ffagent":{"enabled":false,"apiUrl":"https://api.service.ff-agent.com/v1/WebService/","webApiToken":"","webApiKey":"","accessToken":""},"sharepoint":{"enabled":false,"tenantId":"","clientId":"","clientSecret":"","siteName":"","backupPath":"/FloriLAN/Backup/"}}')
ON CONFLICT (key) DO NOTHING;
