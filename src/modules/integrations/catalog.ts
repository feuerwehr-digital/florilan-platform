/**
 * FloriLAN Integration Catalog
 * Single source of truth for all integrations.
 * Each entry contains everything: metadata, logo, description, config fields, recommended modules.
 */

export interface IntegrationConfigField {
  name: string;
  label: string;
  type: 'text' | 'password' | 'email' | 'url' | 'number' | 'select' | 'textarea';
  required: boolean;
  placeholder?: string;
  description?: string;
  options?: { label: string; value: string }[];
  encrypted?: boolean;
}

export interface AppLauncherApp {
  /** Unique id within this integration's apps */
  id: string;
  /** Display label on the tile */
  label: string;
  /** Emoji, absolute URL, or relative /logos/ path for the icon */
  icon: string;
  /** URL to open (external) */
  url: string;
}

export interface Integration {
  /** Unique identifier — used in DB, config, and API */
  id: string;
  /** Display name */
  name: string;
  /** One-line description shown in the picker */
  description: string;
  /** Longer description shown in detail/admin view */
  longDescription?: string;
  /** Category for grouping */
  category: IntegrationCategory;
  /** Logo: path to public asset or external URL */
  logoUrl?: string;
  /** Fallback text abbreviation when logo fails */
  logoText: string;
  /** Brand color */
  color: string;
  /** Tags for search */
  tags: string[];
  /** Which FloriLAN modules benefit from this integration */
  recommendedModules: string[];
  /** Config fields for the admin integration settings form */
  configFields: IntegrationConfigField[];
  /** Whether this integration is commonly used (shown prominently) */
  popular?: boolean;
  /**
   * Primary URL for the app launcher tile (the integration's own web app).
   * If set, a single tile is shown for this integration in the app launcher.
   */
  appLauncherUrl?: string;
  /**
   * Additional sub-apps to show in the app launcher (e.g. Microsoft 365 → Teams, SharePoint…).
   * When present, these replace the single appLauncherUrl tile.
   */
  appLauncherApps?: AppLauncherApp[];
}

export type IntegrationCategory =
  | 'alarmierung'
  | 'einsatz'
  | 'verwaltung'
  | 'leitstelle'
  | 'basis-it';

export interface IntegrationCategoryMeta {
  id: IntegrationCategory;
  label: string;
  description: string;
  color: string;
  emoji: string;
}

export const INTEGRATION_CATEGORIES: IntegrationCategoryMeta[] = [
  { id: 'alarmierung',  label: 'Alarmierung',         description: 'Digitale Alarmierung & Rückmeldungen',     color: '#ef4444', emoji: '🚨' },
  { id: 'einsatz',      label: 'Einsatzführung',       description: 'Lagekarte, Navigation & Einsatzmonitor',   color: '#0ea5e9', emoji: '🗺️' },
  { id: 'verwaltung',   label: 'Feuerwehrverwaltung',  description: 'Mitglieder, Geräte & Dokumentation',       color: '#8b5cf6', emoji: '📋' },
  { id: 'leitstelle',   label: 'Leitstelle & BOS',     description: 'Leitstellenanbindung & BOS-Schnittstellen', color: '#22c55e', emoji: '📡' },
  { id: 'basis-it',     label: 'Basis-IT',             description: 'Office, Dokumente & Zusammenarbeit',       color: '#3b82f6', emoji: '💻' },
];

export const INTEGRATION_CATALOG: Integration[] = [
  // ── Alarmierung ──────────────────────────────────────────────────────────────
  {
    id: 'ff-agent',
    name: 'FF-Agent',
    description: 'Alarmierung, Fahrzeugstatus und Mitglieder-Sync für Feuerwehren.',
    longDescription: 'FF-Agent ist die führende Alarmierungs- und Statusplattform für Feuerwehren in Deutschland. Synchronisiert Mitgliederdaten, Fahrzeugstatus und ermöglicht Push-Alarmierungen.',
    category: 'alarmierung',
    logoUrl: 'https://www.ff-agent.com/favicon.ico',
    logoText: 'FFA',
    color: '#dc2626',
    tags: ['alarmierung', 'status', 'mitglieder', 'push'],
    recommendedModules: ['intern', 'verwaltung'],
    popular: true,
    appLauncherUrl: 'https://www.ff-agent.com/app/login',
    configFields: [
      { name: 'orgGuid', label: 'Organisation GUID', type: 'text', required: true, placeholder: '682384e6-ca22-4644-96fa-e728dd699109', description: 'Die eindeutige Organisations-ID von FF-Agent' },
      { name: 'webApiToken', label: 'Web API Token', type: 'password', required: true, encrypted: true, description: 'Web API Token für die Verbindung' },
      { name: 'webApiKey', label: 'Web API Key', type: 'password', required: false, encrypted: true, description: 'Optionaler Web API Key' },
      { name: 'accessToken', label: 'Access Token', type: 'password', required: false, encrypted: true, description: 'Access Token für erweiterte API-Zugriffe' },
      { name: 'syncInterval', label: 'Sync-Intervall (Sekunden)', type: 'number', required: false, placeholder: '300', description: 'Wie oft Daten synchronisiert werden (Standard: 300s)' },
    ],
  },
  {
    id: 'alamos',
    name: 'ALAMOS FE2',
    description: 'Alarmierung, Einsatzbenachrichtigung und Team-Kommunikation.',
    category: 'alarmierung',
    logoUrl: 'https://logo.clearbit.com/alamos.gmbh',
    logoText: 'AL',
    color: '#f97316',
    tags: ['alarmierung', 'einsatz', 'kommunikation'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'apiUrl', label: 'API URL', type: 'url', required: true, placeholder: 'https://api.alamos.de', description: 'Base URL der ALAMOS API' },
      { name: 'clientId', label: 'Client ID', type: 'text', required: true, description: 'OAuth Client ID' },
      { name: 'clientSecret', label: 'Client Secret', type: 'password', required: true, encrypted: true, description: 'OAuth Client Secret' },
    ],
  },
  {
    id: 'divera',
    name: 'DIVERA 24/7',
    description: 'Alarmierung, Verfügbarkeit, Rückmeldungen und Einsatzgruppen.',
    category: 'alarmierung',
    logoUrl: 'https://logo.clearbit.com/divera247.com',
    logoText: 'D24',
    color: '#b91c1c',
    tags: ['alarmierung', 'verfuegbarkeit', 'gruppen'],
    recommendedModules: ['intern'],
    popular: true,
    configFields: [
      { name: 'apiKey', label: 'API Schlüssel', type: 'password', required: true, encrypted: true, description: 'DIVERA 24/7 API Key' },
      { name: 'organizationId', label: 'Organisations-ID', type: 'text', required: true, description: 'Eindeutige ID der Organisation in DIVERA' },
    ],
  },
  {
    id: 'groupalarm',
    name: 'GroupAlarm',
    description: 'Gruppenalarmierung und Benachrichtigung für Organisationen.',
    category: 'alarmierung',
    logoUrl: 'https://logo.clearbit.com/groupalarm.com',
    logoText: 'GA',
    color: '#16a34a',
    tags: ['alarmierung', 'nachrichten', 'gruppen'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'apiKey', label: 'API Schlüssel', type: 'password', required: true, encrypted: true, description: 'GroupAlarm API Key' },
      { name: 'organizationId', label: 'Organisations-ID', type: 'text', required: true, description: 'GroupAlarm Organisations-Identifier' },
    ],
  },

  // ── Einsatzführung ────────────────────────────────────────────────────────────
  {
    id: 'fireboard',
    name: 'Fireboard',
    description: 'Digitale Einsatzführung und Lageunterstützung für BOS.',
    category: 'einsatz',
    logoUrl: 'https://logo.clearbit.com/fireboard.net',
    logoText: 'FB',
    color: '#2563eb',
    tags: ['einsatz', 'lage', 'alarmmonitor', 'fuehrung'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'apiToken', label: 'API Token', type: 'password', required: true, encrypted: true, description: 'Fireboard API Access Token' },
      { name: 'stationId', label: 'Wachen-ID', type: 'text', required: true, description: 'Eindeutige Wachen-ID in Fireboard' },
    ],
  },
  {
    id: 'rescuetablet',
    name: 'rescueTABLET',
    description: 'Einsatzunterstützung und mobile Lageinformationen im Fahrzeug.',
    category: 'einsatz',
    logoUrl: 'https://logo.clearbit.com/rescuetablet.de',
    logoText: 'RT',
    color: '#0891b2',
    tags: ['einsatz', 'tablet', 'lage', 'fahrzeug'],
    recommendedModules: ['intern', 'geraetewart'],
    configFields: [
      { name: 'serverUrl', label: 'Server URL', type: 'url', required: true, placeholder: 'https://rescuetablet.example.com', description: 'rescueTABLET Server Adresse' },
      { name: 'username', label: 'Benutzername', type: 'text', required: true, description: 'Anmeldename für rescueTABLET' },
      { name: 'password', label: 'Passwort', type: 'password', required: true, encrypted: true, description: 'rescueTABLET Passwort' },
    ],
  },
  {
    id: 'lardis-one',
    name: 'LARDIS:ONE',
    description: 'Einsatznavigation, Funk- und Statusunterstützung für Einsatzfahrzeuge.',
    category: 'einsatz',
    logoUrl: 'https://logo.clearbit.com/lardis-one.de',
    logoText: 'L1',
    color: '#0f766e',
    tags: ['navigation', 'funk', 'status', 'fahrzeug'],
    recommendedModules: ['intern', 'geraetewart'],
    configFields: [
      { name: 'licenseKey', label: 'Lizenznummer', type: 'text', required: true, description: 'LARDIS:ONE Lizenznummer' },
      { name: 'dispatcherId', label: 'Dispatcher ID', type: 'text', required: true, description: 'Zugeordnete Dispatcher-ID' },
    ],
  },
  {
    id: 'bosmon',
    name: 'BosMon',
    description: 'Empfang, Weiterleitung und Monitoring von BOS-Meldungen.',
    category: 'einsatz',
    logoUrl: 'https://logo.clearbit.com/bosmon.de',
    logoText: 'BM',
    color: '#0284c7',
    tags: ['bos', 'meldungen', 'schnittstelle', 'monitoring'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'dataFeedUrl', label: 'Daten-Feed URL', type: 'url', required: true, placeholder: 'https://bosmon.example.com/feed', description: 'BOS-Meldungs-Feed Adresse' },
      { name: 'apiKey', label: 'API Schlüssel', type: 'password', required: false, encrypted: true, description: 'Optionaler API Key für authentifizierte Feeds' },
    ],
  },
  {
    id: 'wasserkarte',
    name: 'Wasserkarte.info',
    description: 'Hydranten- und Wasserentnahmestellen für die Einsatzplanung.',
    category: 'einsatz',
    logoUrl: 'https://logo.clearbit.com/wasserkarte.info',
    logoText: 'WK',
    color: '#06b6d4',
    tags: ['hydranten', 'wasser', 'karte', 'einsatz'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'regionCode', label: 'Region/Bundesland', type: 'select', required: true, description: 'Wasserkarte Region', options: [
        { label: 'Baden-Württemberg', value: 'bw' },
        { label: 'Bayern', value: 'by' },
        { label: 'Berlin', value: 'be' },
        { label: 'Brandenburg', value: 'bb' },
        { label: 'Bremen', value: 'hb' },
        { label: 'Hamburg', value: 'hh' },
        { label: 'Hessen', value: 'he' },
        { label: 'Mecklenburg-Vorpommern', value: 'mv' },
        { label: 'Niedersachsen', value: 'ni' },
        { label: 'Nordrhein-Westfalen', value: 'nw' },
        { label: 'Rheinland-Pfalz', value: 'rp' },
        { label: 'Saarland', value: 'sl' },
        { label: 'Sachsen', value: 'sn' },
        { label: 'Sachsen-Anhalt', value: 'st' },
        { label: 'Schleswig-Holstein', value: 'sh' },
        { label: 'Thüringen', value: 'th' },
      ] },
    ],
  },

  // ── Feuerwehrverwaltung ───────────────────────────────────────────────────────
  {
    id: 'sybos',
    name: 'SyBOS',
    description: 'Verwaltungs- und Geräteplattform mit Importen und Datenpflege.',
    longDescription: 'SyBOS ist das führende Verwaltungssystem für Feuerwehren in Bayern. Ermöglicht den Import von Mitglieder- und Gerätedaten direkt in FloriLAN.',
    category: 'verwaltung',
    logoUrl: '/logos/sybos.svg',
    logoText: 'SB',
    color: '#d97706',
    tags: ['verwaltung', 'geraete', 'mitglieder', 'import'],
    recommendedModules: ['verwaltung', 'geraetewart'],
    popular: true,
    appLauncherUrl: 'https://www.sybos.de',
    configFields: [
      { name: 'exportUrl', label: 'Export-URL', type: 'url', required: true, placeholder: 'https://sybos.example.com/export', description: 'SyBOS Daten-Export Endpunkt' },
      { name: 'username', label: 'Benutzername', type: 'text', required: true, description: 'SyBOS Benutzer' },
      { name: 'password', label: 'Passwort', type: 'password', required: true, encrypted: true, description: 'SyBOS Passwort' },
      { name: 'syncEnabled', label: 'Auto-Sync aktivieren', type: 'select', required: false, options: [
        { label: 'Ja', value: 'true' },
        { label: 'Nein', value: 'false' },
      ], description: 'Automatische Synchronisierung der Daten' },
    ],
  },
  {
    id: 'mp-feuer',
    name: 'MP-Feuer',
    description: 'Feuerwehrverwaltung und Datenaustausch aus dem MP-BOS-Umfeld.',
    category: 'verwaltung',
    logoUrl: '/logos/mp-feuer.svg',
    logoText: 'MP',
    color: '#7c3aed',
    tags: ['verwaltung', 'mitglieder', 'daten'],
    recommendedModules: ['verwaltung'],
    appLauncherUrl: 'https://www.mp-feuer.de',
    configFields: [
      { name: 'serverUrl', label: 'MP-BOS Server URL', type: 'url', required: true, placeholder: 'https://mpbos.example.com', description: 'MP-BOS Server Adresse' },
      { name: 'organizationKey', label: 'Organisations-Schlüssel', type: 'text', required: true, description: 'Eindeutiger Organisations-Identifikator' },
    ],
  },
  {
    id: 'feueron',
    name: 'Dragerware.ZMS FeuerON',
    description: 'Verwaltung und Stammdatenplattform für Feuerwehren.',
    category: 'verwaltung',
    logoUrl: '/logos/feueron.svg',
    logoText: 'FO',
    color: '#14b8a6',
    tags: ['verwaltung', 'mitglieder', 'stammdaten'],
    recommendedModules: ['verwaltung'],
    configFields: [
      { name: 'instanceUrl', label: 'Instanz URL', type: 'url', required: true, placeholder: 'https://feueron.example.com', description: 'FeuerON Instanz Adresse' },
      { name: 'apiUsername', label: 'API Benutzername', type: 'text', required: true, description: 'Benutzername für API-Zugriff' },
      { name: 'apiPassword', label: 'API Passwort', type: 'password', required: true, encrypted: true, description: 'Passwort für API-Zugriff' },
    ],
  },
  {
    id: 'fireplan',
    name: 'Fireplan',
    description: 'Planung, Verfügbarkeit und Organisationsstruktur für Feuerwehren.',
    category: 'verwaltung',
    logoUrl: '/logos/fireplan.svg',
    logoText: 'FP',
    color: '#0ea5e9',
    tags: ['planung', 'verwaltung', 'verfuegbarkeit'],
    recommendedModules: ['intern', 'verwaltung'],
    appLauncherUrl: 'https://www.fireplan.de',
    configFields: [
      { name: 'tenantId', label: 'Mandanten-ID', type: 'text', required: true, description: 'Fireplan Mandanten-Identifikator' },
      { name: 'apiKey', label: 'API Schlüssel', type: 'password', required: true, encrypted: true, description: 'Fireplan API Schlüssel' },
    ],
  },

  // ── Leitstelle & BOS ─────────────────────────────────────────────────────────
  {
    id: 'eurocommand',
    name: 'Eurocommand',
    description: 'Einsatzführungssoftware mit BOS-Fokus und Leitstellenanbindung.',
    category: 'leitstelle',
    logoUrl: '/logos/eurocommand.svg',
    logoText: 'EC',
    color: '#15803d',
    tags: ['leitstelle', 'einsatzfuehrung', 'bos'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'connectorUrl', label: 'Connector URL', type: 'url', required: true, placeholder: 'https://eurocommand.example.com', description: 'Eurocommand Connector Adresse' },
      { name: 'facilityId', label: 'Einrichtungs-ID', type: 'text', required: true, description: 'Eindeutige ID der Einrichtung' },
    ],
  },
  {
    id: 'tetracontrol',
    name: 'TETRAcontrol',
    description: 'Schnittstelle für TETRA-/Pager- und Alarmierungsprozesse.',
    category: 'leitstelle',
    logoUrl: '/logos/tetracontrol.svg',
    logoText: 'TC',
    color: '#16a34a',
    tags: ['tetra', 'pager', 'alarmierung', 'schnittstelle'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'webserverUrl', label: 'Webserver URL', type: 'url', required: false, placeholder: 'https://tetracontrol.example.com', description: 'TETRAcontrol Webserver (optional)' },
      { name: 'configFile', label: 'Konfigurationspfad', type: 'text', required: false, placeholder: '/etc/tetracontrol/config.xml', description: 'Lokaler Pfad zur TETRAcontrol Konfiguration' },
    ],
  },
  {
    id: 'edp',
    name: 'EDP',
    description: 'Einsatzleitsoftware für BOS-Leitstellenumfelder.',
    category: 'leitstelle',
    logoUrl: '/logos/edp.svg',
    logoText: 'EDP',
    color: '#22c55e',
    tags: ['leitstelle', 'einsatzleitsoftware', 'bos'],
    recommendedModules: ['intern'],
    configFields: [
      { name: 'dispatchCenterUrl', label: 'Leitstellen-URL', type: 'url', required: true, placeholder: 'https://edp.example.com', description: 'EDP Leitstellen-Schnittstelle' },
      { name: 'facilityCode', label: 'Einrichtungs-Code', type: 'text', required: true, description: 'EDP Einrichtungs-Codierung' },
    ],
  },

  // ── Basis-IT ─────────────────────────────────────────────────────────────────
  {
    id: 'microsoft-365',
    name: 'Microsoft 365',
    description: 'Office, Teams und SharePoint für den Feuerwehr-Alltag.',
    category: 'basis-it',
    logoUrl: 'https://logo.clearbit.com/microsoft.com',
    logoText: 'M365',
    color: '#0078d4',
    tags: ['office', 'teams', 'zusammenarbeit'],
    recommendedModules: ['intern', 'verwaltung'],
    popular: true,
    appLauncherApps: [
      { id: 'ms-teams',      label: 'Teams',      icon: 'https://logo.clearbit.com/teams.microsoft.com', url: 'https://teams.microsoft.com' },
      { id: 'ms-sharepoint', label: 'SharePoint', icon: 'https://logo.clearbit.com/sharepoint.com',      url: 'https://sharepoint.com' },
      { id: 'ms-onedrive',   label: 'OneDrive',   icon: 'https://logo.clearbit.com/onedrive.live.com',   url: 'https://onedrive.com' },
      { id: 'ms-outlook',    label: 'Outlook',    icon: 'https://logo.clearbit.com/outlook.com',         url: 'https://outlook.office.com' },
      { id: 'ms-planner',    label: 'Planner',    icon: '📋',                                             url: 'https://tasks.office.com' },
      { id: 'ms-forms',      label: 'Forms',      icon: '📝',                                             url: 'https://forms.office.com' },
    ],
    configFields: [
      { name: 'tenantId', label: 'Tenant ID', type: 'text', required: true, placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', description: 'Azure AD Tenant ID' },
      { name: 'clientId', label: 'Client ID', type: 'text', required: true, description: 'App-Registrierung Client ID' },
      { name: 'clientSecret', label: 'Client Secret', type: 'password', required: true, encrypted: true, description: 'App-Registrierung Client Secret' },
    ],
  },
  {
    id: 'sharepoint',
    name: 'SharePoint',
    description: 'Dokumentenablage und Teamseiten, oft als Teil von M365.',
    category: 'basis-it',
    logoUrl: 'https://logo.clearbit.com/sharepoint.com',
    logoText: 'SP',
    color: '#2563eb',
    tags: ['dokumente', 'm365', 'teamseiten'],
    recommendedModules: ['intern', 'verwaltung'],
    configFields: [
      { name: 'tenantId', label: 'Tenant ID', type: 'text', required: true, description: 'Azure AD Tenant ID' },
      { name: 'clientId', label: 'Client ID', type: 'text', required: true, description: 'App-Registrierung Client ID' },
      { name: 'clientSecret', label: 'Client Secret', type: 'password', required: true, encrypted: true, description: 'App-Registrierung Client Secret' },
      { name: 'siteName', label: 'Site Name', type: 'text', required: true, description: 'SharePoint Site Name' },
      { name: 'backupPath', label: 'Backup-Pfad', type: 'text', required: false, placeholder: '/FloriLAN/Backup/', description: 'Pfad für automatische Backups' },
    ],
  },
  {
    id: 'nextcloud',
    name: 'Nextcloud',
    description: 'Self-hosted Dateien und gemeinsame Kalender/Kontakte.',
    category: 'basis-it',
    logoUrl: 'https://cdn.simpleicons.org/nextcloud',
    logoText: 'NC',
    color: '#0ea5e9',
    tags: ['dateien', 'self-hosted', 'cloud'],
    recommendedModules: ['intern'],
    appLauncherUrl: '', // filled at runtime from serverUrl config field
    configFields: [
      { name: 'serverUrl', label: 'Server URL', type: 'url', required: true, placeholder: 'https://nextcloud.example.com', description: 'Nextcloud Server Adresse' },
      { name: 'username', label: 'Benutzername', type: 'text', required: true, description: 'Nextcloud Benutzer' },
      { name: 'password', label: 'Passwort / App-Token', type: 'password', required: true, encrypted: true, description: 'Nextcloud App-Passwort' },
    ],
  },
];

/** Get all integrations */
export function getAllIntegrations(): Integration[] {
  return INTEGRATION_CATALOG;
}

/** Get integration by ID */
export function getIntegrationById(id: string): Integration | undefined {
  return INTEGRATION_CATALOG.find(i => i.id === id);
}

/** Get integrations by category */
export function getIntegrationsByCategory(category: IntegrationCategory): Integration[] {
  return INTEGRATION_CATALOG.filter(i => i.category === category);
}

/** Get popular integrations */
export function getPopularIntegrations(): Integration[] {
  return INTEGRATION_CATALOG.filter(i => i.popular);
}

/** Get recommended modules for a set of selected integration IDs */
export function getRecommendedModules(selectedIds: string[]): string[] {
  const modules = new Set<string>();
  for (const id of selectedIds) {
    const integration = getIntegrationById(id);
    if (integration) {
      integration.recommendedModules.forEach(m => modules.add(m));
    }
  }
  return Array.from(modules);
}
