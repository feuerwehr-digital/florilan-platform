// ── App Launcher Registry ──────────────────────────────────────────────────────
// Each entry represents a tile in the waffle-grid app launcher.
// integrationId links to the IntegrationManagerTab catalog so tiles can be
// shown/hidden based on which integrations are configured.

export interface AppLauncherEntry {
  id: string;
  label: string;
  url: string;
  /** Emoji, absolute URL, or relative /logos/ path */
  icon: string;
  /** Color used for the icon background tint */
  color: string;
  /** If set, only show when this integration is configured + enabled */
  integrationId?: string;
  /** If set, only show when this SSO provider is enabled */
  ssoProviderId?: string;
  /** Open in new tab (default: true) */
  external?: boolean;
  /** Category for grouping */
  category: 'microsoft' | 'google' | 'feuerwehr' | 'florilan' | 'other';
}

// ── Microsoft 365 apps (shown when microsoft-365 integration is configured) ───
const MICROSOFT_APPS: AppLauncherEntry[] = [
  {
    id: 'ms-teams',
    label: 'Teams',
    url: 'https://teams.microsoft.com',
    icon: '🟣',
    color: '#5b5ea6',
    integrationId: 'microsoft-365',
    ssoProviderId: 'microsoft',
    category: 'microsoft',
    external: true,
  },
  {
    id: 'ms-sharepoint',
    label: 'SharePoint',
    url: 'https://sharepoint.com',
    icon: '🟩',
    color: '#038387',
    integrationId: 'microsoft-365',
    ssoProviderId: 'microsoft',
    category: 'microsoft',
    external: true,
  },
  {
    id: 'ms-onedrive',
    label: 'OneDrive',
    url: 'https://onedrive.com',
    icon: '🔵',
    color: '#0078d4',
    integrationId: 'microsoft-365',
    ssoProviderId: 'microsoft',
    category: 'microsoft',
    external: true,
  },
  {
    id: 'ms-outlook',
    label: 'Outlook',
    url: 'https://outlook.office.com',
    icon: '📧',
    color: '#0078d4',
    integrationId: 'microsoft-365',
    ssoProviderId: 'microsoft',
    category: 'microsoft',
    external: true,
  },
  {
    id: 'ms-planner',
    label: 'Planner',
    url: 'https://tasks.office.com',
    icon: '📋',
    color: '#31752f',
    integrationId: 'microsoft-365',
    ssoProviderId: 'microsoft',
    category: 'microsoft',
    external: true,
  },
  {
    id: 'ms-forms',
    label: 'Forms',
    url: 'https://forms.office.com',
    icon: '📝',
    color: '#008272',
    integrationId: 'microsoft-365',
    ssoProviderId: 'microsoft',
    category: 'microsoft',
    external: true,
  },
];

// ── FF-Agent ──────────────────────────────────────────────────────────────────
const FF_AGENT_APPS: AppLauncherEntry[] = [
  {
    id: 'ff-agent',
    label: 'FF-Agent',
    url: 'https://www.ff-agent.com/app/login',
    icon: '/logos/florilan-logo-red.png', // fallback — will be overridden by logo
    color: '#CC0000',
    integrationId: 'ff-agent',
    category: 'feuerwehr',
    external: true,
  },
];

// ── SyBOS ─────────────────────────────────────────────────────────────────────
const SYBOS_APPS: AppLauncherEntry[] = [
  {
    id: 'sybos',
    label: 'SyBOS',
    url: 'https://www.sybos.de',
    icon: '/logos/sybos.svg',
    color: '#e63946',
    integrationId: 'sybos',
    category: 'feuerwehr',
    external: true,
  },
];

// ── MP-Feuer ──────────────────────────────────────────────────────────────────
const MP_FEUER_APPS: AppLauncherEntry[] = [
  {
    id: 'mp-feuer',
    label: 'MP-Feuer',
    url: 'https://www.mp-feuer.de',
    icon: '/logos/mp-feuer.svg',
    color: '#f59e0b',
    integrationId: 'mp-feuer',
    category: 'feuerwehr',
    external: true,
  },
];

// ── Fireplan ──────────────────────────────────────────────────────────────────
const FIREPLAN_APPS: AppLauncherEntry[] = [
  {
    id: 'fireplan',
    label: 'Fireplan',
    url: 'https://www.fireplan.de',
    icon: '/logos/fireplan.svg',
    color: '#ef4444',
    integrationId: 'fireplan',
    category: 'feuerwehr',
    external: true,
  },
];

// ── Nextcloud ─────────────────────────────────────────────────────────────────
const NEXTCLOUD_APPS: AppLauncherEntry[] = [
  {
    id: 'nextcloud',
    label: 'Nextcloud',
    url: '', // filled at runtime from SSO config serverUrl
    icon: '☁️',
    color: '#0ea5e9',
    integrationId: 'nextcloud',
    ssoProviderId: 'nextcloud',
    category: 'other',
    external: true,
  },
];

// ── FloriLAN internal links (always shown) ────────────────────────────────────
const FLORILAN_APPS: AppLauncherEntry[] = [
  {
    id: 'florilan-intern',
    label: 'Mitgliederbereich',
    url: '/intern',
    icon: '🏠',
    color: '#CC0000',
    category: 'florilan',
    external: false,
  },
  {
    id: 'florilan-admin',
    label: 'Administration',
    url: '/admin',
    icon: '⚙️',
    color: '#6b7280',
    category: 'florilan',
    external: false,
  },
];

export const ALL_APP_LAUNCHER_ENTRIES: AppLauncherEntry[] = [
  ...FLORILAN_APPS,
  ...MICROSOFT_APPS,
  ...FF_AGENT_APPS,
  ...SYBOS_APPS,
  ...MP_FEUER_APPS,
  ...FIREPLAN_APPS,
  ...NEXTCLOUD_APPS,
];

export const APP_LAUNCHER_CATEGORY_LABELS: Record<AppLauncherEntry['category'], string> = {
  florilan:   'FloriLAN',
  microsoft:  'Microsoft 365',
  feuerwehr:  'Feuerwehr-Apps',
  google:     'Google Workspace',
  other:      'Weitere Apps',
};
