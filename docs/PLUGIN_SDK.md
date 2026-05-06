# FloriLAN Plugin SDK

**Version:** 1.0.0 | **Lizenz:** MIT | **Sprache:** TypeScript

> Das Plugin-SDK ermöglicht es jedem Entwickler, eigene Module für FloriLAN zu erstellen.
> Plugins werden genauso behandelt wie die eingebauten Module (Homepage, Gerätewartung, etc.).

---

## Schnellstart

```bash
# Plugin-Vorlage klonen
git clone https://github.com/florilan/plugin-template my-plugin
cd my-plugin
npm install

# Im FloriLAN-Entwicklungsmodus testen
npm run dev
```

---

## Plugin-Struktur

```
my-plugin/
├── florilan-plugin.json        ← Plugin-Manifest (Pflicht)
├── package.json
├── backend/
│   ├── index.ts                ← Backend-Einstiegspunkt
│   ├── routes.ts               ← Express-Router
│   ├── migrations/
│   │   └── 001_init.sql        ← DB-Tabellen
│   └── services/
│       └── myService.ts
└── frontend/
    ├── index.ts                ← Frontend-Einstiegspunkt
    ├── pages/
    │   └── MyPage.tsx
    └── components/
        └── MyWidget.tsx
```

---

## Plugin-Manifest (`florilan-plugin.json`)

```json
{
  "id": "my-plugin",
  "name": "Mein Plugin",
  "version": "1.0.0",
  "description": "Beschreibung meines Plugins",
  "author": "Dein Name <email@example.com>",
  "license": "MIT",
  "florilan": ">=1.0.0",
  "category": "operations",
  "tags": ["custom", "integration"],
  "icon": "Wrench",
  "color": "#6366F1",
  "permissions": ["db:read", "db:write", "users:read"],
  "backend": {
    "entry": "./backend/index.ts",
    "mountPath": "/api/plugins/my-plugin"
  },
  "frontend": {
    "entry": "./frontend/index.ts"
  }
}
```

### Pflichtfelder

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `id` | `string` | Eindeutige Plugin-ID (kebab-case) |
| `name` | `string` | Anzeigename |
| `version` | `string` | SemVer |
| `florilan` | `string` | Mindest-FloriLAN-Version |
| `backend.entry` | `string` | Backend-Einstiegspunkt |
| `frontend.entry` | `string` | Frontend-Einstiegspunkt |

---

## Backend-Plugin

```typescript
// backend/index.ts
import type { FlorianPlugin } from '@florilan/sdk';
import { router } from './routes';

const plugin: FlorianPlugin = {
  id: 'my-plugin',
  
  // Lifecycle-Hooks
  async onRegister(app, db, config) {
    // Wird beim Start einmalig aufgerufen
    app.use('/api/plugins/my-plugin', router);
  },
  
  async onActivate(db, organizationId) {
    // Wird aufgerufen, wenn das Plugin aktiviert wird
    await db.query('INSERT INTO plugin_my_data ...');
  },
  
  async onDeactivate(db, organizationId) {
    // Wird aufgerufen, wenn das Plugin deaktiviert wird
  },
  
  // Migrations werden automatisch ausgeführt
  migrations: ['./migrations/001_init.sql'],
};

export default plugin;
```

### Verfügbare SDK-Helfer

```typescript
import {
  requireAuth,       // JWT-Auth-Middleware
  requireRole,       // Rollen-Prüfung
  requireModule,     // Modul muss aktiv sein
  db,                // PostgreSQL-Client
  audit,             // Audit-Log-Eintrag erstellen
  config,            // Systemkonfiguration lesen
  sendNotification,  // Push/E-Mail-Benachrichtigung
} from '@florilan/sdk/backend';

// Beispiel: Geschützte Route
router.get('/data',
  requireAuth,
  requireRole(['admin', 'my-plugin-user']),
  async (req, res) => {
    const data = await db.query('SELECT * FROM plugin_my_data');
    await audit.log(req.user.id, 'my-plugin.data.read');
    res.json(data.rows);
  }
);
```

---

## Frontend-Plugin

```typescript
// frontend/index.ts
import type { FlorianFrontendPlugin } from '@florilan/sdk/frontend';
import { MyPage } from './pages/MyPage';
import { MyWidget } from './components/MyWidget';

const plugin: FlorianFrontendPlugin = {
  id: 'my-plugin',
  
  // Sidebar-Eintrag
  sidebar: [{
    label: 'Mein Plugin',
    path: '/plugins/my-plugin',
    icon: 'Wrench',                     // Lucide-Icon-Name
    requiredRoles: ['admin', 'my-role'],
  }],
  
  // Routen
  routes: [{
    path: '/plugins/my-plugin',
    component: MyPage,
    exact: true,
  }],
  
  // Dashboard-Widgets (optional)
  dashboardWidgets: [{
    id: 'my-widget',
    component: MyWidget,
    defaultPosition: { w: 2, h: 1 },
  }],
};

export default plugin;
```

### Verfügbare Hooks

```typescript
import {
  useAuthStore,       // Eingeloggter User
  useConfigStore,     // Systemkonfiguration
  useModuleStore,     // Aktive Module
  useApi,             // Typisierter API-Client
  usePermission,      // Berechtigungsprüfung
} from '@florilan/sdk/frontend';

// Beispiel in einer React-Komponente
export function MyPage() {
  const { user } = useAuthStore();
  const { config } = useConfigStore();
  const { data, loading } = useApi('/api/plugins/my-plugin/data');
  const canEdit = usePermission(['admin', 'my-role']);
  
  return <div>...</div>;
}
```

---

## Berechtigungen

Plugins können eigene Rollen definieren:

```json
// in florilan-plugin.json
{
  "customRoles": [
    {
      "id": "my-plugin-admin",
      "label": "Mein Plugin Admin",
      "description": "Vollzugriff auf Mein Plugin"
    },
    {
      "id": "my-plugin-viewer",
      "label": "Mein Plugin Leser",
      "description": "Nur Lesezugriff"
    }
  ]
}
```

---

## Datenbank

Plugins erhalten ihren eigenen Schema-Namespace:

```sql
-- migrations/001_init.sql
CREATE TABLE IF NOT EXISTS plugin_my_plugin_data (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES config(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  data        JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ON plugin_my_plugin_data(org_id);
```

> **Konvention:** Alle Tabellennamen mit `plugin_<plugin-id>_` prefixen.

---

## SharePoint-Integration

```typescript
import { sharepoint } from '@florilan/sdk/backend';

// In SharePoint hochladen
await sharepoint.upload({
  path: `/sites/${config.orgName}/FloriLAN/MeinPlugin/`,
  filename: 'export.xlsx',
  content: buffer,
});
```

---

## Plugin veröffentlichen

1. Plugin bei `registry.florilan.de` anmelden (kostenlos)
2. `florilan-plugin.json` mit korrekter Signatur versehen
3. `npm publish` oder GitHub Release erstellen
4. Automatische Review (Security-Scan) durch FloriLAN-Team

```bash
# Signieren und veröffentlichen
npx @florilan/cli publish

# Lokale Installation testen
npx @florilan/cli plugin install ./my-plugin
```

---

## Beispiel-Plugins (Open Source)

| Plugin | Beschreibung | Link |
|--------|-------------|------|
| `florilan-garmin` | Garmin GPS-Integration für Fahrzeuge | GitHub |
| `florilan-telegram` | Telegram-Bot für Alarmierungen | GitHub |
| `florilan-ical` | iCal-Kalender-Export | GitHub |
| `florilan-template` | Starter-Template | [github.com/florilan/plugin-template](https://github.com/florilan/plugin-template) |

---

## Fragen & Support

- **GitHub Issues:** [github.com/florilan/plugin-sdk/issues](https://github.com/florilan/plugin-sdk/issues)
- **Discord:** [discord.gg/florilan](https://discord.gg/florilan)
- **Docs:** [docs.florilan.de/plugin-sdk](https://docs.florilan.de/plugin-sdk)

---

*FloriLAN Plugin-SDK ist MIT-lizenziert. Jeder darf Plugins entwickeln, verkaufen oder verschenken.*
