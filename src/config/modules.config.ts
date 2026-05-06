/**
 * FloriLAN Module Configuration
 * 
 * Zentrale Konfigurationsdatei fÒ¼r alle Module.
 * Ò�~hnlich wie docker-compose.yaml definiert diese Datei Metadaten,
 * Setup-Steps und Eigenschaften fÒ¼r jedes Modul.
 */

export interface ModuleConfig {
  id: string;                    // Eindeutige Modul-ID (lowercase)
  name: string;                  // Anzeigename
  description: string;           // Kurzbeschreibung
  version: string;               // Semver
  icon: string;                  // Emoji oder Icon von lucide-react
  domain: 'core' | 'business' | 'admin' | 'public';  // Kategorie
  setupSteps: ModuleSetupStep[]; // Setup-Flow Steps
  requiredPermissions: ModulePermission[]; // Angeforderte Berechtigungen
  defaultConfig?: Record<string, any>;  // Standarteinstellungen
  tags?: string[];               // Kategorisierung
  recommended?: boolean;         // FÒ¼r Setup-Wizard
}

export interface ModuleSetupStep {
  id: string;              // Step-ID (z.B. 'welcome', 'config', 'done')
  label: string;           // Anzeigename
  description?: string;    // Optional: Hilfetext
  componentId?: string;    // Optional: Verweis auf Setup-Komponente (z.B. 'HomepageSetup')
}

export interface ModulePermission {
  id: string;
  title: string;
  accessType: 'Nur Lesen' | 'Lesen und Schreiben' | 'Administrativ';
  reason: string;
}

/**
 * Module-Katalog mit allen verfÒ¼gbaren Modulen
 */
export const MODULES_CATALOG: Record<string, ModuleConfig> = {
  // ��������� CORE MODULES (always active) ���������������������������������������������������������������������������������������������������������
  'auth': {
    id: 'auth',
    name: 'Authentifizierung',
    description: 'Login, Rollen, Berechtigungen',
    version: '1.0.0',
    icon: 'ðŸ⬝',
    domain: 'core',
    setupSteps: [
      { id: 'welcome', label: 'Willkommen' },
      { id: 'permissions', label: 'Berechtigungen' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'users-read-write',
        title: 'Zugriff auf Benutzerkonten und Rollen',
        accessType: 'Lesen und Schreiben',
        reason: 'BenÒ¶tigt fÒ¼r Login, Rollenvergabe und RechteprÒ¼fung.',
      },
    ],
  },

  'admin': {
    id: 'admin',
    name: 'Administration',
    description: 'Systemverwaltung, Einstellungen, Module, Backup',
    version: '1.0.0',
    icon: '�a��️',
    domain: 'core',
    setupSteps: [
      { id: 'welcome', label: 'Willkommen' },
      { id: 'permissions', label: 'Berechtigungen' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'system-admin',
        title: 'Zugriff auf Systemeinstellungen und Module',
        accessType: 'Administrativ',
        reason: 'BenÒ¶tigt zur Verwaltung globaler Einstellungen und aktivierter Module.',
      },
    ],
  },

  'backup': {
    id: 'backup',
    name: 'Datensicherung',
    description: 'Automatisches Backup auf SharePoint',
    version: '1.0.0',
    icon: 'ðŸ�"¾',
    domain: 'core',
    setupSteps: [
      { id: 'welcome', label: 'Willkommen' },
      { id: 'permissions', label: 'Berechtigungen' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'backup-read-write',
        title: 'Zugriff auf Backup-Konfiguration und SicherungsstÒ¤nde',
        accessType: 'Lesen und Schreiben',
        reason: 'BenÒ¶tigt zum Erstellen, Wiederherstellen und Verwalten von Datensicherungen.',
      },
    ],
  },

  // ��������� OPTIONAL MODULES (can be activated/deactivated) ������������������������������������������������
  'homepage': {
    id: 'homepage',
    name: 'Homepage',
    description: 'Ò�ffentliche Website, CMS, News, Termine',
    version: '1.0.0',
    icon: 'ðŸ�',
    domain: 'public',
    setupSteps: [
      { id: 'welcome', label: 'Start', description: 'Willkommen zum Website-Setup' },
      { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestÒ¤tigen' },
      { id: 'setup', label: 'Website konfigurieren', componentId: 'HomepageSetup', description: 'WÒ¤hle ein Template und passe Sektionen an' },
      { id: 'done', label: 'Fertig', description: 'Setup abgeschlossen' },
    ],
    requiredPermissions: [
      {
        id: 'firebrigade-info-read',
        title: 'Zugriff auf Allgemeine Informationen',
        accessType: 'Nur Lesen',
        reason: 'Zum Anzeigen der Feuerwehrdetails auf der Homepage.',
      },
      {
        id: 'news-read',
        title: 'Zugriff auf News und Termine',
        accessType: 'Nur Lesen',
        reason: 'Zum automatischen Ausspielen aktueller Inhalte auf der Website.',
      },
    ],
    tags: ['CMS', 'SEO', 'Website'],
    recommended: true,
  },

  'intern': {
    id: 'intern',
    name: 'Mitgliederbereich',
    description: 'Internes Dashboard fÒ¼r alle Mitglieder',
    version: '1.0.0',
    icon: 'ðŸ��¥',
    domain: 'business',
    setupSteps: [
      { id: 'welcome', label: 'Start', description: 'Mitgliederbereich einrichten' },
      { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestÒ¤tigen' },
      { id: 'config', label: 'Einstellungen', description: 'Dashboard konfigurieren' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'members-read',
        title: 'Zugriff auf Mitgliederdaten',
        accessType: 'Nur Lesen',
        reason: 'BenÒ¶tigt zur Darstellung interner Informationen im Mitgliederbereich.',
      },
    ],
    tags: ['Mitglieder', 'Dashboard'],
    recommended: true,
    defaultConfig: {
      startView: 'dashboard',
      showIncidents: true,
      showEvents: true,
      showAnnouncements: true,
    },
  },

  'geraetewart': {
    id: 'geraetewart',
    name: 'GerÒ¤tewartung',
    description: 'Fahrzeuge, GerÒ¤te, PrÒ¼ffristen, SyBOS-Import',
    version: '1.0.0',
    icon: 'ðŸ⬝§',
    domain: 'business',
    setupSteps: [
      { id: 'welcome', label: 'Start' },
      { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestÒ¤tigen' },
      { id: 'config', label: 'SyBOS konfigurieren' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'equipment-read-write',
        title: 'Zugriff auf GerÒ¤te- und PrÒ¼fdaten',
        accessType: 'Lesen und Schreiben',
        reason: 'BenÒ¶tigt zur Pflege von WartungsstÒ¤nden und PrÒ¼ffristen.',
      },
    ],
    tags: ['Fahrzeuge', 'SyBOS', 'Wartung'],
    recommended: true,
    defaultConfig: {
      sybosUrl: '',
      inspectionIntervalDays: 365,
      inspectionWarningDays: 30,
      enableSybosImport: true,
    },
  },

  'verwaltung': {
    id: 'verwaltung',
    name: 'Verwaltung',
    description: 'Mitglieder, Stunden, Zertifikate, FF-Agent',
    version: '1.0.0',
    icon: 'ðŸ�S⬹',
    domain: 'business',
    setupSteps: [
      { id: 'welcome', label: 'Start' },
      { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestÒ¤tigen' },
      { id: 'config', label: 'FF-Agent verbinden' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'administration-read-write',
        title: 'Zugriff auf Verwaltungs- und Mitgliedsdaten',
        accessType: 'Lesen und Schreiben',
        reason: 'BenÒ¶tigt zum Verwalten von Mitgliedern, Stunden und Zertifikaten.',
      },
    ],
    tags: ['Mitglieder', 'FF-Agent', 'Verwaltung'],
    recommended: true,
    defaultConfig: {
      ffAgentOrgGuid: '',
      defaultRole: 'mitglied',
      syncIntervalHours: 24,
      syncEnabled: true,
    },
  },

  'kleiderwart': {
    id: 'kleiderwart',
    name: 'Kleiderwart',
    description: 'Schutzkleidung, AusrÒ¼stung, Ausgabeprotokoll',
    version: '1.0.0',
    icon: 'ðŸ��⬢',
    domain: 'business',
    setupSteps: [
      { id: 'welcome', label: 'Start' },
      { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestÒ¤tigen' },
      { id: 'config', label: 'Lagerung einrichten' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'gear-read-write',
        title: 'Zugriff auf Bekleidungs- und Ausgabeprotokolle',
        accessType: 'Lesen und Schreiben',
        reason: 'BenÒ¶tigt zur Dokumentation von Ausgabe, RÒ¼cknahme und Bestand.',
      },
    ],
    tags: ['Ausstattung', 'Kleidung'],
    recommended: false,
    defaultConfig: {
      storageLocation: '',
      trackSizes: true,
      trackIssueHistory: true,
    },
  },

  'atemschutz': {
    id: 'atemschutz',
    name: 'Atemschutz',
    description: 'AGT-Verwaltung, G26-PrÒ¼fungen, Protokolle',
    version: '1.0.0',
    icon: 'ðŸ�"¨',
    domain: 'business',
    setupSteps: [
      { id: 'welcome', label: 'Start' },
      { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestÒ¤tigen' },
      { id: 'config', label: 'AGT konfigurieren' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'agt-read-write',
        title: 'Zugriff auf AGT- und Untersuchungsdaten',
        accessType: 'Lesen und Schreiben',
        reason: 'BenÒ¶tigt zur Verwaltung von G26-Terminen und AGT-Nachweisen.',
      },
    ],
    tags: ['AGT', 'G26', 'Sicherheit'],
    recommended: false,
    defaultConfig: {
      warningDays: 90,
      g26Months: 24,
      trainingTrackingEnabled: true,
    },
  },

  'integrations': {
    id: 'integrations',
    name: 'Integrationen',
    description: 'Software-Integrationen und Verbindungen',
    version: '1.0.0',
    icon: 'ðŸ⬝�',
    domain: 'admin',
    setupSteps: [
      { id: 'welcome', label: 'Start' },
      { id: 'permissions', label: 'Berechtigungen', description: 'Erforderliche Zugriffe bestÒ¤tigen' },
      { id: 'done', label: 'Fertig' },
    ],
    requiredPermissions: [
      {
        id: 'integration-admin',
        title: 'Zugriff auf Integrationsschnittstellen',
        accessType: 'Administrativ',
        reason: 'BenÒ¶tigt zum Einrichten und Verwalten externer API-Verbindungen.',
      },
    ],
    tags: ['API', 'Integration'],
    recommended: false,
  },
};

/**
 * Get Module Config by ID
 */
export function getModuleConfig(id: string): ModuleConfig | undefined {
  return MODULES_CATALOG[id];
}

/**
 * Get all modules
 */
export function getAllModuleConfigs(): ModuleConfig[] {
  return Object.values(MODULES_CATALOG);
}

/**
 * Get recommended modules for a fresh setup
 */
export function getRecommendedModules(): ModuleConfig[] {
  return getAllModuleConfigs().filter(m => m.recommended && m.domain !== 'core');
}

/**
 * Get setup steps for a module
 */
export function getModuleSetupSteps(moduleId: string): ModuleSetupStep[] {
  const config = getModuleConfig(moduleId);
  return config?.setupSteps ?? [];
}
