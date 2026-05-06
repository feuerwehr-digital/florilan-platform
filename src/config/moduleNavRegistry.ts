/**
 * Module Navigation Registry
 *
 * Each module declares its own nav entry here.
 * The Sidebar reads this registry — no nav items are hardcoded in the Sidebar itself.
 * To add a new module's nav entry, just add it to MODULE_NAV_ITEMS below.
 *
 * Fields:
 *  - moduleId:     matches the id in useModuleStore (undefined = always shown, e.g. admin)
 *  - path:         react-router path
 *  - label:        display label
 *  - icon:         lucide-react icon name (string) — Sidebar resolves it
 *  - requiredRoles: user must have at least one of these roles
 *  - section:      optional section header above this item
 *  - order:        sort order (lower = higher up)
 */

export interface ModuleNavItem {
  moduleId?: string;
  path: string;
  label: string;
  /** lucide-react icon name, e.g. 'LayoutDashboard' */
  iconName: string;
  requiredRoles: string[];
  section?: string;
  order: number;
}

export const MODULE_NAV_ITEMS: ModuleNavItem[] = [
  // ── Core / always visible ──────────────────────────────────────────────────
  {
    moduleId: 'intern',
    path: '/intern',
    label: 'Übersicht',
    iconName: 'LayoutDashboard',
    requiredRoles: ['mitglied', 'geraetewart', 'verwaltung', 'redakteur', 'admin'],
    order: 10,
  },

  // ── Optional modules ───────────────────────────────────────────────────────
  {
    moduleId: 'geraetewart',
    path: '/geraetewartung',
    label: 'Gerätewartung',
    iconName: 'Wrench',
    requiredRoles: ['geraetewart', 'admin'],
    section: 'Fachbereiche',
    order: 20,
  },
  {
    moduleId: 'verwaltung',
    path: '/verwaltung',
    label: 'Verwaltung',
    iconName: 'ClipboardList',
    requiredRoles: ['verwaltung', 'admin'],
    order: 30,
  },
  {
    moduleId: 'homepage',
    path: '/redaktion',
    label: 'Website-Redaktion',
    iconName: 'FileEdit',
    requiredRoles: ['redakteur', 'admin'],
    order: 40,
  },
  {
    moduleId: 'kleiderwart',
    path: '/kleiderwart',
    label: 'Kleiderwart',
    iconName: 'Shirt',
    requiredRoles: ['kleiderwart', 'admin'],
    order: 50,
  },
  {
    moduleId: 'atemschutz',
    path: '/atemschutz',
    label: 'Atemschutz',
    iconName: 'Wind',
    requiredRoles: ['atemschutz', 'admin'],
    order: 60,
  },

  // ── System ─────────────────────────────────────────────────────────────────
  {
    // No moduleId — admin is always active (core module)
    path: '/admin',
    label: 'Administration',
    iconName: 'ShieldCheck',
    requiredRoles: ['admin'],
    section: 'System',
    order: 100,
  },

  // ── External links ─────────────────────────────────────────────────────────
  {
    path: '/',
    label: 'Öffentliche Website',
    iconName: 'Globe',
    requiredRoles: ['mitglied', 'geraetewart', 'verwaltung', 'redakteur', 'admin'],
    section: 'Links',
    order: 200,
  },
];
