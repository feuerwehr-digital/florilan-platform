// Mock data for development – replace with real API/DB calls in production
import type { User, Incident, Equipment, Activity, Announcement, Article, CalendarEvent, VehicleStatus } from '../types';

export const MOCK_USER: User = {
  id: '1',
  email: 'mustermann@ffe-s.de',
  displayName: 'Max Mustermann',
  firstName: 'Max',
  lastName: 'Mustermann',
  role: 'admin',
  department: 'Aktive Abteilung',
  joinDate: '2015-03-01',
  status: 'active',
  phone: '+49 89 12345678',
  certificates: [
    { id: 'c1', name: 'Truppmann Teil 1', issuedDate: '2016-04-01', issuer: 'LFV Bayern' },
    { id: 'c2', name: 'Truppmann Teil 2', issuedDate: '2016-10-01', issuer: 'LFV Bayern' },
    { id: 'c3', name: 'Truppführer', issuedDate: '2018-06-15', issuer: 'LFV Bayern' },
    { id: 'c4', name: 'Maschinisten-Ausbildung', issuedDate: '2020-03-10', issuer: 'LFV Bayern' },
    { id: 'c5', name: 'Sprechfunker', issuedDate: '2017-09-20', expiryDate: '2027-09-20', issuer: 'LFV Bayern' },
  ],
  hoursTotal: 842,
};

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'e1',
    alarmDate: new Date().toISOString(),
    keyword: 'B 2',
    type: 'Brand',
    message: 'Küchenbrand, Person gerettet',
    location: 'Hauptstraße 12',
    district: 'Ebenhausen',
    lat: 47.9821,
    lng: 11.4564,
    operationResources: 'LF 10, TLF 4000',
    status: 'active',
  },
  {
    id: 'e2',
    alarmDate: new Date(Date.now() - 3600000 * 5).toISOString(),
    keyword: 'THL 1',
    type: 'THL',
    message: 'Verkehrsunfall, eingeklemmte Person',
    location: 'B11, Höhe km 42',
    district: 'Schäftlarn',
    status: 'completed',
  },
  {
    id: 'e3',
    alarmDate: new Date(Date.now() - 86400000 * 2).toISOString(),
    keyword: 'B 1',
    type: 'Brand',
    message: 'Brennender Heuballen',
    location: 'Feldweg, Flur 7',
    district: 'Ebenhausen',
    status: 'completed',
  },
];

export const MOCK_VEHICLE_STATUSES: VehicleStatus[] = [
  { address: '1234567', status: 2, type: 'ISSI', name: 'LF 10 (28/1)', lastUpdate: new Date().toISOString() },
  { address: '1234568', status: 2, type: 'ISSI', name: 'TLF 4000 (28/2)', lastUpdate: new Date().toISOString() },
  { address: '1234569', status: 1, type: 'ISSI', name: 'MTW (28/8)', lastUpdate: new Date(Date.now() - 600000).toISOString() },
  { address: '1234570', status: 6, type: 'ISSI', name: 'KdoW (28/10)', lastUpdate: new Date(Date.now() - 1800000).toISOString() },
];

export const MOCK_EQUIPMENT: Equipment[] = [
  {
    id: '42546', bezeichnung: '3-Kantschlüssel MZF', kategorie: 'Geräte',
    klasse1: 'Handwerkzeug und Meßgerät (DIN)', status: 'verfügbar',
    seriennummer: '—', hersteller: '—',
  },
  {
    id: '42547', bezeichnung: 'Atemschutzgerät PA 90 Plus', kategorie: 'Atemschutz',
    klasse1: 'Atemschutzgeräte', inventarNr: 'AS-001', status: 'verfügbar',
    seriennummer: 'AS9023451', hersteller: 'MSA Safety',
    nextInspectionDate: new Date(Date.now() + 30 * 86400000).toISOString(),
    lastInspectionDate: new Date(Date.now() - 335 * 86400000).toISOString(),
    anschaffungsDatum: '2020-05-15',
  },
  {
    id: '42548', bezeichnung: 'Motorsäge Stihl MS 461', kategorie: 'Motorsägen',
    klasse1: 'Motorsägen und Trenngeräte', inventarNr: 'MS-002', status: 'in_wartung',
    seriennummer: 'MS4612345', hersteller: 'Stihl',
    nextInspectionDate: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: '42549', bezeichnung: 'Hydraulisches Rettungsgerät', kategorie: 'Rettungsgeräte',
    klasse1: 'Hydraulische Rettungsgeräte', inventarNr: 'HR-001', status: 'verfügbar',
    seriennummer: 'LK20233', hersteller: 'Lukas',
    nextInspectionDate: new Date(Date.now() + 180 * 86400000).toISOString(),
  },
  {
    id: '42550', bezeichnung: 'Stromerzeuger 8 kVA', kategorie: 'Elektrotechnik',
    klasse1: 'Stromerzeuger', inventarNr: 'SE-001', status: 'verfügbar',
    seriennummer: 'SE8KVA001', hersteller: 'Honda',
    anschaffungsDatum: '2019-08-01',
  },
  {
    id: '42551', bezeichnung: 'Wärmebildkamera', kategorie: 'Geräte',
    klasse1: 'Wärmedetektion', inventarNr: 'WBK-001', status: 'defekt',
    seriennummer: 'WBK2024x', hersteller: 'FLIR',
    bemerkung: 'Display defekt, in Reparatur',
  },
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    von: '2026-01-01T17:00:00', bis: '2026-01-01T18:00:00', dauer: 1,
    dienststelle: 'FF Ebenhausen-Schäftlarn', zuname: 'Schöller', vorname: 'Tim',
    taetigkeit: 'Verwaltung Individuell', fachbereich: 'Verwaltung',
  },
  {
    von: '2026-01-15T19:00:00', bis: '2026-01-15T21:30:00', dauer: 2.5,
    dienststelle: 'FF Ebenhausen-Schäftlarn', zuname: 'Mustermann', vorname: 'Max',
    taetigkeit: 'Übung', fachbereich: 'Brandbekämpfung', fahrzeug: 'LF 10',
  },
  {
    von: '2026-02-05T07:00:00', bis: '2026-02-05T10:00:00', dauer: 3,
    dienststelle: 'FF Ebenhausen-Schäftlarn', zuname: 'Müller', vorname: 'Franz',
    taetigkeit: 'Einsatz', fachbereich: 'Brandbekämpfung', fahrzeug: 'TLF 4000',
  },
];

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a1',
    title: '🔥 Jahreshauptversammlung 2026',
    content: 'Die Jahreshauptversammlung findet am 15. Februar 2026 um 19:00 Uhr im Feuerwehrhaus statt. Bitte um vollständige Anwesenheit aller aktiven Mitglieder.',
    author: 'Kommandant Maier',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    priority: 'high',
    targetRoles: ['member', 'geraetewart', 'verwaltung', 'editor', 'admin'],
  },
  {
    id: 'a2',
    title: '⚠️ Übung nächste Woche',
    content: 'Dienstag, 19:00 Uhr: Atemschutzübung – bitte Atemschutzträger vollzählig erscheinen.',
    author: 'Gruppenführer Schmidt',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    priority: 'normal',
    targetRoles: ['member', 'geraetewart', 'verwaltung', 'editor', 'admin'],
  },
  {
    id: 'a3',
    title: '📋 Neue Prüftermine Atemschutzgeräte',
    content: 'Die jährliche Prüfung der Atemschutzgeräte findet am 20. Januar statt.',
    author: 'Gerätewart Huber',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    priority: 'normal',
    targetRoles: ['geraetewart', 'admin'],
  },
];

export const MOCK_ARTICLES: Article[] = [
  {
    id: 'art1',
    title: 'Successful participation in county competition',
    slug: 'kreisbewerb-2025-erfolgreich',
    excerpt: 'Die Feuerwehr Ebenhausen-Schäftlarn nahm erfolgreich am Kreisbewerb 2025 teil und belegte einen hervorragenden 3. Platz.',
    content: '<p>Wir sind stolz auf unsere Mannschaft...</p>',
    author: 'Pressewart Kern',
    publishedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    status: 'published',
    tags: ['Wettbewerb', 'Erfolg'],
    metaTitle: 'Kreisbewerb 2025 – FFE-S belegt 3. Platz',
    metaDescription: 'Die Freiwillige Feuerwehr Ebenhausen-Schäftlarn nimmt am Kreisbewerb 2025 teil.',
  },
  {
    id: 'art2',
    title: 'Neues Tanklöschfahrzeug übergeben',
    slug: 'neues-tlf-uebergabe',
    excerpt: 'Mit einem Festakt wurde heute das neue Tanklöschfahrzeug TLF 4000 an die Wehr übergeben.',
    content: '<p>Ein neues Fahrzeug für die Feuerwehr...</p>',
    author: 'Pressewart Kern',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'draft',
    tags: ['Fahrzeug', 'TLF'],
  },
];

export const MOCK_CALENDAR: CalendarEvent[] = [
  {
    id: 'ev1', title: 'Monatsübung',
    start: new Date(Date.now() + 86400000 * 4).toISOString(),
    end: new Date(Date.now() + 86400000 * 4 + 7200000).toISOString(),
    type: 'exercise', description: 'ABC-Schutz Übung',
  },
  {
    id: 'ev2', title: 'Jahreshauptversammlung',
    start: new Date(Date.now() + 86400000 * 11).toISOString(),
    allDay: true, type: 'other',
  },
  {
    id: 'ev3', title: 'Atemschutz-Fortbildung',
    start: new Date(Date.now() + 86400000 * 18).toISOString(),
    type: 'training', description: 'Pflichtfortbildung für alle AS-Träger',
  },
];

// Stats summary
export const MOCK_STATS = {
  totalMembers: 47,
  activeMembers: 38,
  equipmentCount: 327,
  equipmentDue: 12,  // due for inspection
  totalHoursYear: 1842,
  incidentsYear: 23,
  activeMembersTrend: '+2 dieses Jahr',
  incidentsTrend: '+3 ggü. Vorjahr',
};
