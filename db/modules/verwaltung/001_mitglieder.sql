-- FloriLAN Module: Verwaltung
CREATE TABLE IF NOT EXISTS vw_mitglieder (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Persönliche Daten
  vorname TEXT NOT NULL,
  nachname TEXT NOT NULL,
  geburtsdatum DATE,
  geschlecht TEXT,
  
  -- Kontakt
  email TEXT,
  telefon TEXT,
  mobil TEXT,
  strasse TEXT,
  plz TEXT,
  ort TEXT,
  
  -- Feuerwehr
  mitglieds_nr TEXT,
  eintrittsdatum DATE,
  austrittsdatum DATE,
  dienstgrad TEXT,
  funktion TEXT,
  gruppe TEXT,
  status TEXT DEFAULT 'aktiv' CHECK (status IN ('aktiv', 'inaktiv', 'passiv', 'ehrenamt')),
  
  -- Berechtigungen/Qualifikationen
  qualifikationen TEXT[],
  fuehrerschein TEXT[],
  
  -- FF-Agent / ADR
  adr_id TEXT,
  ffagent_id TEXT,
  
  -- Notfallkontakt  
  notfall_name TEXT,
  notfall_telefon TEXT,
  
  foto_url TEXT,
  bemerkung TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vw_mitgl_status ON vw_mitglieder(status);
CREATE INDEX IF NOT EXISTS idx_vw_mitgl_adr ON vw_mitglieder(adr_id);

-- Stunden/Tätigkeiten (SyBOS Import)
CREATE TABLE IF NOT EXISTS vw_taetigkeiten (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mitglied_id UUID REFERENCES vw_mitglieder(id) ON DELETE SET NULL,
  
  -- SyBOS-Felder (alle 13 Spalten)
  von TIMESTAMPTZ NOT NULL,
  bis TIMESTAMPTZ NOT NULL,
  dauer_h NUMERIC NOT NULL,
  dienststelle TEXT,
  zuname TEXT,
  vorname TEXT,
  taetigkeit TEXT NOT NULL,
  fachbereich TEXT,
  fahrzeug TEXT,
  fahrzeug_anzahl NUMERIC,
  fahrzeug_einheit TEXT,
  bemerkung TEXT,
  adr_id TEXT,
  
  import_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vw_taet_mitglied ON vw_taetigkeiten(mitglied_id);
CREATE INDEX IF NOT EXISTS idx_vw_taet_von ON vw_taetigkeiten(von DESC);
CREATE INDEX IF NOT EXISTS idx_vw_taet_adr ON vw_taetigkeiten(adr_id);

-- Zertifikate/Lehrgänge  
CREATE TABLE IF NOT EXISTS vw_zertifikate (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mitglied_id UUID NOT NULL REFERENCES vw_mitglieder(id) ON DELETE CASCADE,
  bezeichnung TEXT NOT NULL,
  typ TEXT,
  ausgestellt_am DATE,
  gueltig_bis DATE,
  aussteller TEXT,
  dokument_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vw_zert_mitglied ON vw_zertifikate(mitglied_id);

-- Import-Protokoll
CREATE TABLE IF NOT EXISTS vw_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  typ TEXT NOT NULL CHECK (typ IN ('taetigkeiten', 'mitglieder')),
  filename TEXT NOT NULL,
  total_rows INTEGER,
  imported_rows INTEGER,
  skipped_rows INTEGER,
  errors JSONB,
  imported_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
