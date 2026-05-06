// ============================================================
// Global Types for Feuerwehr Digital
// Generic enough for any fire department
// ============================================================

// App Configuration (stored in DB / admin settings)
export interface AppConfig {
  // Branding
  organizationName: string;
  organizationShortName: string;
  primaryColor: string;
  logoUrl?: string;
  // Domains
  domains: {
    public?: string;
    intern?: string;
    geraetewartung?: string;
    verwaltung?: string;
    admin?: string;
    redaktion?: string;
  };
  // Microsoft 365 / Azure AD
  azure: {
    clientId: string;
    tenantId: string;
    redirectUri: string;
  };
  // FF-Agent
  ffAgent: {
    enabled: boolean;
    apiUrl: string; // https://api.service.ff-agent.com/v1/WebService/
    webApiToken: string;
    webApiKey: string;
    accessToken: string;
  };
  // MP-Feuer / External Trainings
  mpFeuerUrl?: string;
}

// User / Member
export interface User {
  id: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department?: string;
  joinDate?: string;
  status: 'active' | 'inactive' | 'honorary';
  avatar?: string;
  phone?: string;
  certificates?: Certificate[];
  hoursTotal?: number;
}

export type UserRole =
  | 'member'        // Normales Mitglied
  | 'geraetewart'   // Gerätewart
  | 'kleiderwart'   // Kleiderwart
  | 'atemschutzwart'// Atemschutzwart
  | 'verwaltung'    // Verwaltung
  | 'editor'        // Website-Redakteur
  | 'gruppenfuehrer'// Gruppenführer
  | 'kommandant'    // Kommandant
  | 'vorstand'      // Vorstand
  | 'admin';        // Administrator

// Bavarian Fire Department Ranks
export type BavarianRank = 
  | 'Kein Dienstgrad'
  | 'Feuerwehranwärter'
  | 'Feuerwehrmann'
  | 'Oberfeuerwehrmann'
  | 'Hauptfeuerwehrmann'
  | 'Löschmeister'
  | 'Oberlöschmeister'
  | 'Hauptlöschmeister'
  | 'Brandmeister'
  | 'Oberbrandmeister'
  | 'Hauptbrandmeister'
  | 'Kreisbrandmeister'
  | 'Stadtbrandmeister'
  | 'Kreisbrandinspektor'
  | 'Stadtbrandinspektor'
  | 'Kreisbrandrat'
  | 'Stadtbrandrat'
  | 'Stellv. Kommandant'
  | 'Kommandant';

// FF-Agent Incident / Einsatz
export interface Incident {
  id: string;
  alarmDate: string;
  keyword: string;
  type?: string;
  message: string;
  details?: string;
  location?: string;
  district?: string;
  lat?: number;
  lng?: number;
  operationResources?: string;
  object?: string;
  status: 'active' | 'completed';
}

// Equipment / Gerät (SyBOS)
export interface Equipment {
  id: string;
  bezeichnung: string;
  inventarNr?: string;
  zusatzInventarNr?: string;
  barcodes?: string;
  kategorie?: string;
  klasse1?: string;
  klasse2?: string;
  klasse3?: string;
  kurzbezeichnungKlasse1?: string;
  kurzbezeichnungKlasse2?: string;
  kurzbezeichnungKlasse3?: string;
  vorlage?: string;
  dienststelle?: string;
  organisationsId?: string;
  verfuegbarVon?: string;
  verfuegbarBis?: string;
  einheitVerwendungsnachweis?: string;
  status: 'verfügbar' | 'in_wartung' | 'defekt' | 'ausgemustert';
  anschaffungsDatum?: string;
  lebensdauer?: number;
  einheit?: string;
  einkaufspreis?: number;
  hersteller?: string;
  herstellerTyp?: string;
  herstellungsJahr?: number;
  seriennummer?: string;
  bemerkung?: string;
  materialTyp?: string;
  zubehoer?: string;
  besitzer?: string;
  nextInspectionDate?: string;
  lastInspectionDate?: string;
}

// Activity / Tätigkeit (SyBOS)
export interface Activity {
  id?: string;
  von: string;
  bis: string;
  dauer: number; // Stunden
  dienststelle: string;
  zuname: string;
  vorname: string;
  taetigkeit: string;
  fachbereich?: string;
  fahrzeug?: string;
  fahrzeugAnzahl?: number;
  fahrzeugEinheit?: string;
  bemerkung?: string;
  adrId?: string;
}

// Certificate / Zertifikat
export interface Certificate {
  id: string;
  name: string;
  issuedDate: string;
  expiryDate?: string;
  issuer?: string;
  fileUrl?: string;
}

// Announcement / Ankündigung
export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  createdAt: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  targetRoles: UserRole[];
  attachments?: string[];
}

// News Article (Website)
export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string; // HTML/Markdown
  coverImage?: string;
  author: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'review' | 'published';
  tags?: string[];
  metaTitle?: string;
  metaDescription?: string;
}

// Calendar Event
export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  allDay?: boolean;
  description?: string;
  location?: string;
  type: 'exercise' | 'incident' | 'training' | 'other';
  targetRoles?: UserRole[];
}

// Maintenance Record / Wartungsprotokoll
export interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  date: string;
  type: 'inspection' | 'repair' | 'service';
  performedBy: string;
  result: 'ok' | 'repaired' | 'decommissioned';
  notes?: string;
  nextDueDate?: string;
}

// Vehicle Status (FF-Agent)
export interface VehicleStatus {
  address: string;
  status: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  type: 'TSI' | 'ISSI';
  name?: string;
  lastUpdate?: string;
}

export const VEHICLE_STATUS_LABELS: Record<number, string> = {
  0: 'Außer Dienst',
  1: 'Einsatzbereit auf Funk',
  2: 'Einsatzbereit auf Wache',
  3: 'Auf Einsatzfahrt',
  4: 'Am Einsatzort',
  5: 'Sprechwunsch',
  6: 'Nicht einsatzbereit',
};

export const VEHICLE_STATUS_COLORS: Record<number, string> = {
  0: '#6b7280',
  1: '#22c55e',
  2: '#3b82f6',
  3: '#f59e0b',
  4: '#ef4444',
  5: '#a855f7',
  6: '#ef4444',
};
