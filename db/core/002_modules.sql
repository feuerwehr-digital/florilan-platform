-- FloriLAN Core: Module Registry
CREATE TABLE IF NOT EXISTS modules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  version TEXT NOT NULL DEFAULT '1.0.0',
  is_core BOOLEAN NOT NULL DEFAULT false,
  enabled BOOLEAN NOT NULL DEFAULT false,
  activated_at TIMESTAMPTZ,
  icon TEXT,
  color TEXT,
  sort_order INT DEFAULT 99,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Register all available modules
INSERT INTO modules (id, name, description, is_core, enabled, icon, color, sort_order) VALUES
  ('admin',       'Administration',    'Systemverwaltung, Einstellungen, Module, Backup', true,  true,  'Settings',    '#6366F1', 0),
  ('auth',        'Authentifizierung', 'Login, Rollen, Berechtigungen',                  true,  true,  'Shield',      '#6366F1', 1),
  ('backup',      'Datensicherung',    'Automatisches Backup auf SharePoint',             true,  true,  'Database',    '#6366F1', 2),
  ('homepage',    'Homepage',          'Öffentliche Website, CMS, News, Termine',         false, false, 'Globe',       '#10B981', 10),
  ('intern',      'Mitgliederbereich', 'Dashboard für alle Mitglieder, Kalender',         false, false, 'Users',       '#3B82F6', 11),
  ('geraetewart', 'Gerätewartung',     'Fahrzeuge, Geräte, Prüffristen, SyBOS-Import',   false, false, 'Wrench',      '#F59E0B', 12),
  ('verwaltung',  'Verwaltung',        'Mitglieder, Stunden, Zertifikate, FF-Agent',     false, false, 'Clipboard',   '#8B5CF6', 13),
  ('kleiderwart', 'Kleiderwart',       'Schutzkleidung, Ausrüstung, Ausgabeprotokoll',   false, false, 'Shirt',       '#EC4899', 14),
  ('atemschutz',  'Atemschutz',        'AGT-Verwaltung, G26-Prüfungen, Protokolle',      false, false, 'Wind',        '#06B6D4', 15)
ON CONFLICT (id) DO NOTHING;
