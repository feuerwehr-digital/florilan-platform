/**
 * FloriLAN Role & Permission System
 *
 * Defines all available permissions — both system-level and per-module.
 * Module permissions are declared here and referenced by module ID so the
 * RolesTab can dynamically show only permissions for installed/active modules.
 *
 * Permission IDs follow the pattern:  <scope>:<action>
 *   system:admin_settings        — can edit global settings
 *   system:module_management     — can activate/deactivate modules
 *   module:homepage:content      — can manage homepage content
 *   module:geraetewart:admin     — can admin the geraetewart module
 */

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Permission {
  id: string;
  label: string;
  description: string;
  /** 'read' | 'write' | 'admin' — used for visual indicator */
  level: 'read' | 'write' | 'admin';
}

export interface PermissionGroup {
  id: string;
  label: string;
  description: string;
  /** null = system-level, otherwise the module ID */
  moduleId: string | null;
  color: string;
  emoji: string;
  permissions: Permission[];
}

export interface RoleDefinition {
  id: string;
  label: string;
  description: string;
  color: string;
  /** Permission IDs granted to this role */
  permissions: string[];
  /** Whether this role is built-in and cannot be deleted */
  builtin: boolean;
  /** Sort order */
  order: number;
}

// ── System-level permission groups ────────────────────────────────────────────

export const SYSTEM_PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: 'system-admin',
    label: 'Administration',
    description: 'Systemweite Einstellungen und Konfiguration',
    moduleId: null,
    color: '#CC0000',
    emoji: '⚙️',
    permissions: [
      { id: 'system:admin_settings',      label: 'Allgemeine Einstellungen',    description: 'Organisationsname, Farbe, Logo bearbeiten',          level: 'admin' },
      { id: 'system:design_settings',     label: 'Design & Branding',           description: 'Primärfarbe und Logo-URL ändern',                    level: 'admin' },
      { id: 'system:module_management',   label: 'Modulverwaltung',             description: 'Module aktivieren, deaktivieren und einrichten',     level: 'admin' },
      { id: 'system:integration_management', label: 'Integrationsverwaltung',   description: 'Externe Systeme verbinden und konfigurieren',        level: 'admin' },
      { id: 'system:user_management',     label: 'Benutzerverwaltung',          description: 'Benutzer einladen, deaktivieren und Rollen vergeben', level: 'admin' },
      { id: 'system:role_management',     label: 'Rollenverwaltung',            description: 'Rollen erstellen, bearbeiten und löschen',           level: 'admin' },
      { id: 'system:sso_management',      label: 'SSO-Konfiguration',           description: 'Single Sign-On Provider einrichten',                 level: 'admin' },
      { id: 'system:audit_log',           label: 'Audit-Log einsehen',          description: 'Systemprotokoll und Änderungshistorie lesen',        level: 'read'  },
      { id: 'system:backup_management',   label: 'Backup-Verwaltung',           description: 'Datensicherungen erstellen und herunterladen',       level: 'admin' },
      { id: 'system:demo_management',     label: 'Demo-Instanz verwalten',      description: 'Demo-Modus aktivieren und Demo-Daten laden',         level: 'admin' },
    ],
  },
];

// ── Per-module permission groups ──────────────────────────────────────────────

export const MODULE_PERMISSION_GROUPS: PermissionGroup[] = [
  // ── Homepage ────────────────────────────────────────────────────────────────
  {
    id: 'module-homepage',
    label: 'Homepage',
    description: 'Öffentliche Website und CMS',
    moduleId: 'homepage',
    color: '#10B981',
    emoji: '🌐',
    permissions: [
      { id: 'module:homepage:view',         label: 'Website ansehen',            description: 'Öffentliche Website und Vorschau aufrufen',          level: 'read'  },
      { id: 'module:homepage:content',      label: 'Beitragsverwaltung',         description: 'News, Artikel und Termine erstellen und bearbeiten', level: 'write' },
      { id: 'module:homepage:media',        label: 'Medienverwaltung',           description: 'Bilder und Dateien hochladen und verwalten',         level: 'write' },
      { id: 'module:homepage:pages',        label: 'Seitenverwaltung',           description: 'Statische Seiten (Impressum, Über uns) bearbeiten',  level: 'write' },
      { id: 'module:homepage:design',       label: 'Design & Theme',             description: 'Template, Farben und Layout anpassen',               level: 'admin' },
      { id: 'module:homepage:admin',        label: 'Administrative Verwaltung',  description: 'Vollzugriff auf alle Homepage-Einstellungen',        level: 'admin' },
    ],
  },

  // ── Intern ──────────────────────────────────────────────────────────────────
  {
    id: 'module-intern',
    label: 'Mitgliederbereich',
    description: 'Internes Dashboard und Kalender',
    moduleId: 'intern',
    color: '#3B82F6',
    emoji: '👥',
    permissions: [
      { id: 'module:intern:view',           label: 'Dashboard aufrufen',         description: 'Internes Dashboard und Kalender einsehen',           level: 'read'  },
      { id: 'module:intern:announcements',  label: 'Ankündigungen verwalten',    description: 'Ankündigungen und Hinweise erstellen',               level: 'write' },
      { id: 'module:intern:events',         label: 'Termine verwalten',          description: 'Dienstplan und Termine bearbeiten',                  level: 'write' },
      { id: 'module:intern:documents',      label: 'Dokumente verwalten',        description: 'Interne Dokumente hochladen und freigeben',          level: 'write' },
      { id: 'module:intern:admin',          label: 'Administrative Verwaltung',  description: 'Vollzugriff auf alle Mitgliederbereich-Einstellungen', level: 'admin' },
    ],
  },

  // ── Gerätewartung ────────────────────────────────────────────────────────────
  {
    id: 'module-geraetewart',
    label: 'Gerätewartung',
    description: 'Fahrzeuge, Geräte und Prüffristen',
    moduleId: 'geraetewart',
    color: '#F59E0B',
    emoji: '🔧',
    permissions: [
      { id: 'module:geraetewart:view',      label: 'Geräte einsehen',            description: 'Gerätelist und Prüfstatus lesen',                    level: 'read'  },
      { id: 'module:geraetewart:edit',      label: 'Geräte bearbeiten',          description: 'Gerätedaten und Prüffristen aktualisieren',          level: 'write' },
      { id: 'module:geraetewart:import',    label: 'SyBOS-Import',               description: 'Gerätedaten aus SyBOS importieren',                  level: 'write' },
      { id: 'module:geraetewart:wartung',   label: 'Wartungsprotokolle',         description: 'Wartungseinträge erstellen und einsehen',            level: 'write' },
      { id: 'module:geraetewart:admin',     label: 'Administrative Verwaltung',  description: 'Vollzugriff auf alle Gerätewartungs-Einstellungen',  level: 'admin' },
    ],
  },

  // ── Verwaltung ───────────────────────────────────────────────────────────────
  {
    id: 'module-verwaltung',
    label: 'Verwaltung',
    description: 'Mitglieder, Stunden und Zertifikate',
    moduleId: 'verwaltung',
    color: '#8B5CF6',
    emoji: '📋',
    permissions: [
      { id: 'module:verwaltung:view',       label: 'Mitglieder einsehen',        description: 'Mitgliederliste und Stammdaten lesen',               level: 'read'  },
      { id: 'module:verwaltung:edit',       label: 'Mitglieder bearbeiten',      description: 'Mitgliederdaten anlegen und aktualisieren',          level: 'write' },
      { id: 'module:verwaltung:stunden',    label: 'Stundenverwaltung',          description: 'Dienstzeiten und Stunden erfassen und auswerten',    level: 'write' },
      { id: 'module:verwaltung:zertifikate',label: 'Zertifikatsverwaltung',      description: 'Qualifikationen und Zertifikate verwalten',          level: 'write' },
      { id: 'module:verwaltung:import',     label: 'Datenimport',                description: 'Mitglieder- und Tätigkeitsdaten importieren',        level: 'write' },
      { id: 'module:verwaltung:admin',      label: 'Administrative Verwaltung',  description: 'Vollzugriff auf alle Verwaltungs-Einstellungen',     level: 'admin' },
    ],
  },

  // ── Kleiderwart ──────────────────────────────────────────────────────────────
  {
    id: 'module-kleiderwart',
    label: 'Kleiderwart',
    description: 'Schutzkleidung und Ausgabeprotokolle',
    moduleId: 'kleiderwart',
    color: '#EC4899',
    emoji: '👕',
    permissions: [
      { id: 'module:kleiderwart:view',      label: 'Bestand einsehen',           description: 'Kleidungsbestand und Ausgabehistorie lesen',         level: 'read'  },
      { id: 'module:kleiderwart:edit',      label: 'Bestand bearbeiten',         description: 'Kleidungsartikel und Bestände aktualisieren',        level: 'write' },
      { id: 'module:kleiderwart:ausgabe',   label: 'Ausgabe verwalten',          description: 'Ausgabe und Rücknahme von Bekleidung erfassen',      level: 'write' },
      { id: 'module:kleiderwart:admin',     label: 'Administrative Verwaltung',  description: 'Vollzugriff auf alle Kleiderwart-Einstellungen',     level: 'admin' },
    ],
  },

  // ── Atemschutz ───────────────────────────────────────────────────────────────
  {
    id: 'module-atemschutz',
    label: 'Atemschutz',
    description: 'AGT-Verwaltung und G26-Prüfungen',
    moduleId: 'atemschutz',
    color: '#06B6D4',
    emoji: '🦺',
    permissions: [
      { id: 'module:atemschutz:view',       label: 'AGT-Daten einsehen',         description: 'AGT-Liste und G26-Status lesen',                     level: 'read'  },
      { id: 'module:atemschutz:edit',       label: 'AGT-Daten bearbeiten',       description: 'AGT-Einträge und Prüffristen aktualisieren',         level: 'write' },
      { id: 'module:atemschutz:uebungen',   label: 'Übungsprotokolle',           description: 'Atemschutzübungen erfassen und einsehen',            level: 'write' },
      { id: 'module:atemschutz:admin',      label: 'Administrative Verwaltung',  description: 'Vollzugriff auf alle Atemschutz-Einstellungen',      level: 'admin' },
    ],
  },
];

// ── All permission groups combined ────────────────────────────────────────────

export function getAllPermissionGroups(): PermissionGroup[] {
  return [...SYSTEM_PERMISSION_GROUPS, ...MODULE_PERMISSION_GROUPS];
}

/** Get permission groups for a specific set of active module IDs */
export function getPermissionGroupsForModules(activeModuleIds: string[]): PermissionGroup[] {
  return [
    ...SYSTEM_PERMISSION_GROUPS,
    ...MODULE_PERMISSION_GROUPS.filter(g => g.moduleId === null || activeModuleIds.includes(g.moduleId)),
  ];
}

/** Flat list of all permission IDs */
export function getAllPermissionIds(): string[] {
  return getAllPermissionGroups().flatMap(g => g.permissions.map(p => p.id));
}

// ── Built-in role definitions ─────────────────────────────────────────────────

export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    id: 'admin',
    label: 'Administrator',
    description: 'Voller Systemzugriff auf alle Bereiche und Module',
    color: '#CC0000',
    builtin: true,
    order: 0,
    permissions: getAllPermissionIds(), // all permissions
  },
  {
    id: 'verwaltung',
    label: 'Verwaltung',
    description: 'Mitglieder, Stunden und Zertifikate verwalten',
    color: '#3b82f6',
    builtin: false,
    order: 1,
    permissions: [
      'module:intern:view',
      'module:verwaltung:view',
      'module:verwaltung:edit',
      'module:verwaltung:stunden',
      'module:verwaltung:zertifikate',
      'module:verwaltung:import',
    ],
  },
  {
    id: 'geraetewart',
    label: 'Gerätewart',
    description: 'Inventar, Prüfungen und Wartung verwalten',
    color: '#f59e0b',
    builtin: false,
    order: 2,
    permissions: [
      'module:intern:view',
      'module:geraetewart:view',
      'module:geraetewart:edit',
      'module:geraetewart:import',
      'module:geraetewart:wartung',
    ],
  },
  {
    id: 'redakteur',
    label: 'Website-Redakteur',
    description: 'News, Artikel und Seiten auf der Homepage verwalten',
    color: '#8b5cf6',
    builtin: false,
    order: 3,
    permissions: [
      'module:intern:view',
      'module:homepage:view',
      'module:homepage:content',
      'module:homepage:media',
      'module:homepage:pages',
    ],
  },
  {
    id: 'kleiderwart',
    label: 'Kleiderwart',
    description: 'Bekleidung und Spindverwaltung',
    color: '#ec4899',
    builtin: false,
    order: 4,
    permissions: [
      'module:intern:view',
      'module:kleiderwart:view',
      'module:kleiderwart:edit',
      'module:kleiderwart:ausgabe',
    ],
  },
  {
    id: 'atemschutz',
    label: 'Atemschutz',
    description: 'AGT-Verwaltung und G26-Prüfungen',
    color: '#06b6d4',
    builtin: false,
    order: 5,
    permissions: [
      'module:intern:view',
      'module:atemschutz:view',
      'module:atemschutz:edit',
      'module:atemschutz:uebungen',
    ],
  },
  {
    id: 'mitglied',
    label: 'Mitglied',
    description: 'Grundzugriff: Dashboard, Kalender und Ankündigungen',
    color: '#6b7280',
    builtin: false,
    order: 6,
    permissions: [
      'module:intern:view',
    ],
  },
];

/** Level badge color */
export const LEVEL_COLORS: Record<string, string> = {
  read:  '#3b82f6',
  write: '#f59e0b',
  admin: '#ef4444',
};

/** Level label */
export const LEVEL_LABELS: Record<string, string> = {
  read:  'Lesen',
  write: 'Schreiben',
  admin: 'Admin',
};
