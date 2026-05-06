import { create } from 'zustand';
import type { BavarianRank } from '../types';

// ============================================================
// Types
// ============================================================

export interface Qualifikation {
  id: string;
  bezeichnung: string | BavarianRank; 
  typ: 'Funktion' | 'Leistungsabzeichen' | 'Dienstgrad' | 'Mitgliedschaft';
  datumVon: string;
  datumBis?: string;
  zertifikatUrl?: string; // URL zum hochgeladenen PDF/Dokument
}

export interface Ausstattung {
  id: string;
  bezeichnung: string; // z.B. "Feuerwehrhelm HEROS", "Jacke Bayern"
  typ: 'Bekleidung' | 'Kommunikation' | 'Sonstige Sachmittel';
  ausgabeDatum: string;
  groesse?: string; // z.B. "50/52"
  anzahl: number;
}

export interface Dokument {
  id: string;
  bezeichnung: string; // z.B. "G26.3 Untersuchung", "Zeugnis MTA"
  datum: string;
  typ: 'Dokument' | 'Zertifikat' | 'Überprüfung';
  url: string; // PDF pfad
  sizeKb?: number;
}

export interface PersonalDaten {
  anrede: string;
  vorname: string;
  zuname: string;
  geburtsdatum: string;
  strasse: string;
  plzOrt: string;
  email: string;
  ms365Email?: string; // NEU: Für Self-Service Rechte
  telefonPrivat?: string;
  telefonMobil?: string;
  syBosId?: string;
  beruf?: string;
}

export interface FieldHistoryEntry {
  id: string;
  feld: string;
  alterWert: string;
  neuerWert: string;
  datum: string;
  autor: string;
}

export interface VerwaltungsMitglied {
  id: string;
  personal: PersonalDaten;
  status: 'Aktiv' | 'Passiv' | 'Jugend';
  eintrittsDatum: string;
  dienstgrad?: BavarianRank; // NEU
  qualifikationen: Qualifikation[];
  ausstattung: Ausstattung[];
  dokumente: Dokument[];
  historie: FieldHistoryEntry[]; // NEU für Feld-Historie
}

export interface Mitgliedsantrag {
  id: string;
  vorname: string;
  nachname: string;
  email: string;
  telefon?: string;
  art: 'Aktiv' | 'Passiv' | 'Jugend';
  eingangsdatum: string;
  status: 'Neu' | 'Einkleidung' | 'Account Erstellung' | 'Willkommensgespräch' | 'Abgeschlossen';
}

interface VerwaltungState {
  mitglieder: VerwaltungsMitglied[];
  antraege: Mitgliedsantrag[];
  
  addAntrag: (antrag: Omit<Mitgliedsantrag, 'id' | 'eingangsdatum' | 'status'>) => void;
  updateAntragStatus: (id: string, status: Mitgliedsantrag['status']) => void;
  updateAntrag: (id: string, data: Partial<Mitgliedsantrag>) => void; // NEU
  updateMitglied: (id: string, data: Partial<VerwaltungsMitglied>) => void;
  updatePersonaldaten: (id: string, data: Partial<PersonalDaten>) => void; // NEU
  setDienstgrad: (mitgliedId: string, dienstgrad: BavarianRank) => void;
  addZertifikatZuQualifikation: (mitgliedId: string, qualId: string, dokumentUrl: string) => void;
}

// ============================================================
// Mock Data Initializer
// ============================================================

const MOCK_MITGLIEDER: VerwaltungsMitglied[] = [
  {
    id: 'm1',
    personal: {
      anrede: 'Herr',
      vorname: 'Simon',
      zuname: 'Kümmel',
      geburtsdatum: '1995-04-12',
      strasse: 'Am Feuerwehrhaus 1',
      plzOrt: '82064 Ebenhausen',
      email: 'simon.kuemmel@ffe-s.de',
      ms365Email: 'simon.kuemmel@ffe-s.de', 
      telefonMobil: '0151 1234567',
      syBosId: '13204',
      beruf: 'Entwickler'
    },
    status: 'Aktiv',
    eintrittsDatum: '2021-09-06',
    dienstgrad: 'Oberfeuerwehrmann', // Real rank
    qualifikationen: [
      { id: 'q1', bezeichnung: 'Atemschutzgeräteträger', typ: 'Funktion', datumVon: '2025-03-24' },
      { id: 'q2', bezeichnung: 'Oberfeuerwehrmann', typ: 'Dienstgrad', datumVon: '2023-01-06' },
      { id: 'q3', bezeichnung: 'Pilot UAV', typ: 'Funktion', datumVon: '2025-06-12' },
      { id: 'q4', bezeichnung: 'Leistungsabzeichen THL Stufe 1', typ: 'Leistungsabzeichen', datumVon: '2024-07-19' }
    ],
    ausstattung: [
      { id: 'a1', bezeichnung: 'Feuerwehrhelm HEROS Titan', typ: 'Bekleidung', ausgabeDatum: '2023-04-02', anzahl: 1 },
      { id: 'a2', bezeichnung: 'Hose Löschanzug', typ: 'Bekleidung', ausgabeDatum: '2023-04-02', groesse: '48/50 D', anzahl: 1 },
      { id: 'a3', bezeichnung: 'Schlüssel Gerätehaus EH', typ: 'Sonstige Sachmittel', ausgabeDatum: '2022-02-06', anzahl: 1 },
      { id: 'a4', bezeichnung: 'TETRA Pager', typ: 'Kommunikation', ausgabeDatum: '2025-03-10', anzahl: 1 }
    ],
    dokumente: [
      { id: 'd1', bezeichnung: 'Zeugnis First Responder', datum: '2024-03-02', typ: 'Dokument', url: '/mocks/mta.pdf', sizeKb: 295 },
      { id: 'd2', bezeichnung: 'G26 Untersuchung', datum: '2024-08-14', typ: 'Überprüfung', url: '/mocks/g26.pdf', sizeKb: 1414 },
      { id: 'd3', bezeichnung: 'Atemschutz Zeugnis', datum: '2025-03-24', typ: 'Zertifikat', url: '/mocks/as.pdf', sizeKb: 80 }
    ],
    historie: []
  },
  {
    id: 'm2',
    personal: {
      anrede: 'Frau',
      vorname: 'Laura',
      zuname: 'Müller',
      geburtsdatum: '1998-11-20',
      strasse: 'Hauptstraße 15',
      plzOrt: '82064 Schäftlarn',
      email: 'laura.mueller@ffe-s.de',
      ms365Email: 'laura.mueller@ffe-s.de',
      telefonMobil: '0170 9876543',
      syBosId: '13205'
    },
    status: 'Aktiv',
    eintrittsDatum: '2020-05-10',
    dienstgrad: 'Hauptfeuerwehrmann',
    qualifikationen: [
      { id: 'q2_1', bezeichnung: 'Hauptfeuerwehrmann', typ: 'Dienstgrad', datumVon: '2024-01-01' },
      { id: 'q2_2', bezeichnung: 'Gruppenführer', typ: 'Funktion', datumVon: '2025-01-15' },
    ],
    ausstattung: [
      { id: 'a2_1', bezeichnung: 'Feuerwehrhelm HEROS Titan', typ: 'Bekleidung', ausgabeDatum: '2020-05-15', anzahl: 1 },
      { id: 'a2_2', bezeichnung: 'TETRA Pager', typ: 'Kommunikation', ausgabeDatum: '2020-05-15', anzahl: 1 }
    ],
    dokumente: [],
    historie: []
  }
];

const MOCK_ANTRAEGE: Mitgliedsantrag[] = [
  { id: 'ant1', vorname: 'Max', nachname: 'Mustermann', email: 'max@example.com', art: 'Aktiv', eingangsdatum: '2026-03-01', status: 'Einkleidung' },
  { id: 'ant2', vorname: 'Lisa', nachname: 'Schmid', email: 'lisa@example.com', art: 'Jugend', eingangsdatum: '2026-03-15', status: 'Neu' },
  { id: 'ant3', vorname: 'Andreas', nachname: 'Walter', email: 'andi@example.com', art: 'Passiv', eingangsdatum: '2026-03-20', status: 'Account Erstellung' },
  { id: 'ant4', vorname: 'Thomas', nachname: 'Klein', email: 'tk@example.com', art: 'Aktiv', eingangsdatum: '2026-04-01', status: 'Willkommensgespräch' }
];

export const useVerwaltungStore = create<VerwaltungState>((set) => ({
  mitglieder: MOCK_MITGLIEDER,
  antraege: MOCK_ANTRAEGE,

  addAntrag: (antrag) => set((state) => ({
    antraege: [
      ...state.antraege,
      {
        ...antrag,
        id: `ant${Date.now()}`,
        eingangsdatum: new Date().toISOString().split('T')[0],
        status: 'Neu'
      }
    ]
  })),

  updateAntragStatus: (id, status) => set((state) => ({
    antraege: state.antraege.map(a => a.id === id ? { ...a, status } : a)
  })),

  updateAntrag: (id, data) => set((state) => ({
    antraege: state.antraege.map(a => a.id === id ? { ...a, ...data } : a)
  })),

  updateMitglied: (id, data) => set((state) => ({
    mitglieder: state.mitglieder.map(m => m.id === id ? { ...m, ...data } : m)
  })),

  updatePersonaldaten: (id, data) => set((state) => {
    // Current user context (to log author of change)
    // We can't access useAuthStore inside Zustand directly, but we will assume 'System / Self-Service' 
    // unless we pass author explicitly. Let's just pass data and determine changes.
    return {
      mitglieder: state.mitglieder.map(m => {
        if (m.id !== id) return m;

        const newHistorie = [...m.historie];
        const now = new Date().toISOString();

        // Check which fields changed
        Object.keys(data).forEach(key => {
          const k = key as keyof PersonalDaten;
          if (m.personal[k] !== data[k]) {
            newHistorie.unshift({
               id: `h_${Date.now()}_${Math.random()}`,
               feld: k,
               alterWert: String(m.personal[k] || ''),
               neuerWert: String(data[k] || ''),
               datum: now,
               autor: 'Aktueller Benutzer' // In a real app we'd pass the auth user here
            });
          }
        });

        return { ...m, historie: newHistorie, personal: { ...m.personal, ...data } };
      })
    };
  }),

  // Setzt Dienstgrad UND fügt automatisch eine Qualifikation für die Historie hinzu
  setDienstgrad: (mitgliedId, dienstgrad) => set((state) => ({
    mitglieder: state.mitglieder.map(m => {
      if (m.id !== mitgliedId) return m;
      
      const newQuali = {
        id: `q_auto_${Date.now()}`,
        bezeichnung: dienstgrad,
        typ: 'Dienstgrad' as const,
        datumVon: new Date().toISOString().split('T')[0]
      };

      return {
        ...m,
        dienstgrad,
        qualifikationen: [newQuali, ...m.qualifikationen]
      };
    })
  })),

  addZertifikatZuQualifikation: (mitgliedId, qualId, dokumentUrl) => set((state) => ({
    mitglieder: state.mitglieder.map(m => {
      if (m.id !== mitgliedId) return m;
      return {
        ...m,
        qualifikationen: m.qualifikationen.map(q => {
          if (q.id !== qualId) return q;
          return { ...q, zertifikatUrl: dokumentUrl };
        })
      };
    })
  }))
}));
