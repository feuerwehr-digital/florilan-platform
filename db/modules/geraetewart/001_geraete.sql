-- FloriLAN Module: Gerätewartung
CREATE TABLE IF NOT EXISTS gw_geraete (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sybos_id INTEGER UNIQUE,
  bezeichnung TEXT NOT NULL,
  inventar_nr TEXT,
  zusatz_inventar_nr TEXT,
  barcodes TEXT,
  kategorie TEXT,
  klasse_1 TEXT,
  klasse_2 TEXT,
  klasse_3 TEXT,
  vorlage TEXT,
  dienststelle TEXT,
  verfuegbar_von DATE,
  verfuegbar_bis DATE,
  einheit_verwendungsnachweis TEXT,
  status TEXT DEFAULT 'aktiv',
  anschaffungs_datum DATE,
  lebensdauer NUMERIC,
  einheit TEXT,
  einkaufspreis NUMERIC,
  hersteller TEXT,
  hersteller_typ TEXT,
  baujahr INTEGER,
  seriennummer TEXT,
  bemerkung TEXT,
  material_typ TEXT,
  zubehoer TEXT,
  besitzer TEXT,
  naechste_pruefung DATE,
  foto_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gw_geraete_status ON gw_geraete(status);
CREATE INDEX IF NOT EXISTS idx_gw_geraete_kategorie ON gw_geraete(kategorie);
CREATE INDEX IF NOT EXISTS idx_gw_geraete_sybos ON gw_geraete(sybos_id);

-- Wartungsaufträge
CREATE TABLE IF NOT EXISTS gw_wartungsauftraege (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  geraet_id UUID REFERENCES gw_geraete(id) ON DELETE CASCADE,
  typ TEXT NOT NULL CHECK (typ IN ('pruefung', 'wartung', 'reparatur', 'reinigung')),
  faellig_am DATE,
  erledigt_am DATE,
  erledigt_von UUID REFERENCES users(id),
  status TEXT DEFAULT 'offen' CHECK (status IN ('offen', 'in_bearbeitung', 'erledigt', 'abgebrochen')),
  beschreibung TEXT,
  ergebnis TEXT,
  kosten NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gw_wartung_geraet ON gw_wartungsauftraege(geraet_id);
CREATE INDEX IF NOT EXISTS idx_gw_wartung_status ON gw_wartungsauftraege(status);
CREATE INDEX IF NOT EXISTS idx_gw_wartung_faellig ON gw_wartungsauftraege(faellig_am);

-- Import-Protokoll
CREATE TABLE IF NOT EXISTS gw_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  total_rows INTEGER,
  imported_rows INTEGER,
  skipped_rows INTEGER,
  error_rows INTEGER,
  errors JSONB,
  imported_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
