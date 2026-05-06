# AGENTS.md — FloriLAN Source of Truth
> Machine-readable manual for every AI agent working on this project.
> Last generated: 2026-04-11 | Source: deep static analysis of the codebase.
> **This file is the single source of truth. When in doubt, read this file first.**

---

## [Stack]

### Frontend
| Concern | Technology | Exact Version |
|---|---|---|
| Framework | React | ^19.2.4 |
| Language | TypeScript | ~5.9.3 |
| Build tool | Vite | ^8.0.1 |
| Router | react-router-dom | ^7.14.0 |
| State management | Zustand | ^5.0.12 |
| Server state / caching | @tanstack/react-query | ^5.96.2 |
| Animations | framer-motion | ^12.38.0 |
| Icons | lucide-react | ^1.7.0 |
| Toasts / notifications | react-hot-toast | ^2.6.0 |
| Charts | recharts | ^3.8.1 |
| File uploads | react-dropzone | ^15.0.0 |
| Excel parsing | xlsx | ^0.18.5 |
| Date utilities | date-fns | ^4.1.0 |
| Class name utility | clsx | ^2.1.1 |
| Auth (Azure AD / SSO) | @azure/msal-browser + @azure/msal-react | ^5.x |

**There is NO Tailwind CSS in this project.** Styling is done exclusively with:
1. Global CSS custom properties (CSS variables) defined in `florilan/src/index.css`
2. Semantic utility class names defined in the same file (`.btn`, `.card`, `.badge`, etc.)
3. Inline `style={{}}` props for component-specific overrides

### Backend
| Concern | Technology | Exact Version |
|---|---|---|
| Runtime | Node.js (ESM) | — |
| Framework | Express | ^5.1.0 |
| Language | TypeScript | ^5.8.3 |
| Database | PostgreSQL | via `pg` ^8.13.3 |
| Auth | JWT (jsonwebtoken ^9.0.2) + bcryptjs ^3.0.2 |
| SSO | @azure/msal-node ^3.5.2 |
| Validation | Zod | ^3.24.2 |
| File uploads | multer | ^1.4.5-lts.2 |
| Scheduled jobs | node-cron | ^3.0.3 |
| Security | helmet ^8.0.0 + express-rate-limit ^7.5.0 |
| Dev runner | tsx | ^4.19.3 |

### Infrastructure
- **Frontend dev server**: `http://localhost:5173` (Vite)
- **Backend API server**: `http://localhost:3001` (Express)
- **Database**: PostgreSQL on `localhost:5432`, database name `florilan`
- **Vite proxy**: All `/api` and `/health` requests from the frontend are proxied to `http://localhost:3001` in development. In production, set `VITE_API_URL`.
- **Docker**: `florilan/docker-compose.yml` orchestrates the full stack.

---

## [Design Tokens]

All tokens are CSS custom properties on `:root`. Dark mode overrides are on `[data-theme='dark']`.
The theme attribute is set on `document.documentElement` by the React app.

### Brand / Primary Colors
```
--color-primary:        #CC0000   ← Fire Red (default; overridable per-org via admin)
--color-primary-dark:   #990000   ← Hover / pressed state
--color-primary-light:  #FF1A1A   ← Highlight / accent
--color-primary-muted:  rgba(204, 0, 0, 0.12)   ← Active nav background, badge bg
--color-primary-border: rgba(204, 0, 0, 0.25)   ← Hover border on interactive items
--shadow-primary:       0 4px 20px rgba(204, 0, 0, 0.25)  ← Primary button shadow
```

> NOTE: The primary color is DYNAMIC. Each organization can override it via the Admin UI.
> The app writes it to `document.documentElement.style.setProperty('--color-primary', ...)` at runtime.
> Always reference `var(--color-primary)` — never hardcode `#CC0000` in components.

### Semantic Colors (fixed, not overridable)
```
--color-success:  #22c55e
--color-warning:  #f59e0b
--color-danger:   #ef4444
--color-info:     #3b82f6
```

### Surface Colors — Light Mode
```
--bg-base:       #f5f5f5   ← Page background
--bg-surface:    #ffffff   ← Card / panel background
--bg-surface-2:  #fafafa   ← Table header, secondary panel
--bg-surface-3:  #f0f0f0   ← Hover state, skeleton, tag background
--bg-overlay:    rgba(0, 0, 0, 0.5)  ← Modal backdrop
```

### Surface Colors — Dark Mode  (`[data-theme='dark']`)
```
--bg-base:       #0a0a0a
--bg-surface:    #141414
--bg-surface-2:  #1a1a1a
--bg-surface-3:  #222222
--bg-overlay:    rgba(0, 0, 0, 0.7)
```

### Text Colors — Light Mode
```
--text-primary:    #111111
--text-secondary:  #555555
--text-muted:      #888888
--text-on-primary: #ffffff   ← Text on colored backgrounds (buttons, badges)
```

### Text Colors — Dark Mode
```
--text-primary:    #f0f0f0
--text-secondary:  #a0a0a0
--text-muted:      #666666
```

### Borders
```
--border-color:  #e5e5e5  (dark: #2a2a2a)
```

### Border Radii
```
--border-radius-sm:   6px
--border-radius:      10px   ← Default for inputs, buttons, nav items
--border-radius-lg:   16px   ← Cards, table containers
--border-radius-xl:   24px
--border-radius-full: 9999px ← Pills, badges, avatars, status dots
```

### Shadows
```
--shadow-sm:      0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)
--shadow:         0 4px 12px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.05)
--shadow-lg:      0 10px 30px rgba(0,0,0,0.10), 0 4px 10px rgba(0,0,0,0.06)
--shadow-primary: 0 4px 20px rgba(204, 0, 0, 0.25)
```

### Spacing Scale
```
--space-1:   4px
--space-2:   8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px
```

### Typography
```
--font-sans: 'Inter', system-ui, -apple-system, sans-serif
--font-mono: 'JetBrains Mono', 'Fira Code', monospace

--font-size-xs:   0.75rem   (12px)
--font-size-sm:   0.875rem  (14px)  ← Most UI text
--font-size-base: 1rem      (16px)
--font-size-lg:   1.125rem  (18px)
--font-size-xl:   1.25rem   (20px)
--font-size-2xl:  1.5rem    (24px)
--font-size-3xl:  1.875rem  (30px)  ← Page titles, stat values
--font-size-4xl:  2.25rem   (36px)
```

### Transitions
```
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1)
--transition:      250ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-slow: 400ms cubic-bezier(0.4, 0, 0.2, 1)
```

### Layout Dimensions
```
--sidebar-width:     260px
--sidebar-collapsed:  68px
--topbar-height:      64px
```

### Badge Color Variants
```
.badge-red    → bg: rgba(204,0,0,0.12),      color: #CC0000
.badge-green  → bg: rgba(34,197,94,0.12),    color: #16a34a  (dark: #4ade80)
.badge-yellow → bg: rgba(245,158,11,0.12),   color: #d97706  (dark: #fbbf24)
.badge-blue   → bg: rgba(59,130,246,0.12),   color: #2563eb  (dark: #60a5fa)
.badge-gray   → bg: var(--bg-surface-3),     color: var(--text-secondary)
.badge-purple → bg: rgba(168,85,247,0.12),   color: #9333ea
```

### Stat Icon Color Variants
```
.stat-icon-red    → bg: var(--color-primary-muted),        color: var(--color-primary)
.stat-icon-green  → bg: rgba(34,197,94,0.12),              color: #16a34a
.stat-icon-blue   → bg: rgba(59,130,246,0.12),             color: #2563eb
.stat-icon-yellow → bg: rgba(245,158,11,0.12),             color: #d97706
.stat-icon-purple → bg: rgba(168,85,247,0.12),             color: #9333ea
```

---

## [Architectural Rules]

### 1. File & Folder Structure

```
florilan/
├── src/
│   ├── api/
│   │   └── client.ts          ← ONLY place for HTTP calls. All API namespaces live here.
│   ├── components/            ← Shared, reusable UI components (Sidebar, TopBar, etc.)
│   │   ├── admin/
│   │   └── verwaltung/
│   ├── config/                ← Frontend config objects (modules, lifecycle, software catalog)
│   ├── data/                  ← Static/mock data files (mockData.ts, softwareCatalog.ts)
│   ├── modules/               ← Feature modules. Each module = one folder with index.ts + page components.
│   │   ├── admin/
│   │   ├── atemschutz/
│   │   ├── auth/
│   │   ├── backup/
│   │   ├── geraetewart/
│   │   ├── homepage/
│   │   ├── integrations/
│   │   ├── intern/
│   │   ├── kleiderwart/
│   │   └── verwaltung/
│   ├── pages/                 ← Route-level page components (thin wrappers or standalone pages)
│   ├── store/                 ← Zustand stores (index.ts = auth + config + module stores)
│   └── types/
│       └── index.ts           ← ALL shared TypeScript types live here. No inline type definitions.
└── backend/
    └── src/
        ├── modules/
        │   ├── auth/          ← Core module (always active)
        │   ├── admin/         ← Core module (always active)
        │   ├── backup/        ← Core module (always active)
        │   └── optional/      ← Optional modules (geraetewart, verwaltung, etc.)
        ├── db/
        │   ├── client.ts      ← PostgreSQL pool
        │   └── migrate.ts     ← Migration runner
        └── middleware/
            └── auth.ts        ← JWT verification middleware
```

### 2. API Client Rules

- **All HTTP calls MUST go through `florilan/src/api/client.ts`.**
- The base URL is `''` (empty string) in development — Vite proxies `/api/*` to `http://localhost:3001`.
- The client automatically attaches the JWT from `localStorage.getItem('florilan_access_token')`.
- On 401, the client automatically attempts token refresh via `POST /api/auth/refresh`.
- On refresh failure, the client clears tokens and redirects to `/login`.
- **Never call `fetch()` or `axios` directly in a component or store.** Always use the `api` object or a named API namespace (`authApi`, `adminApi`, `geraetewartApi`, `verwaltungApi`, `backupApi`).

### 3. REST API Endpoints (Backend at localhost:3001)

#### Auth (Core — always active)
```
POST   /api/auth/login              → { accessToken, refreshToken, user }
POST   /api/auth/refresh            → { accessToken, refreshToken }
POST   /api/auth/logout
GET    /api/auth/me                 → User object
GET    /api/auth/setup/status       → { setupComplete: boolean }
POST   /api/auth/setup/init         → First-run setup
```

#### Admin (Core — always active)
```
GET    /api/admin/config            → Record<string, any>
PUT    /api/admin/config
GET    /api/admin/modules           → Module[]
POST   /api/admin/modules/:id/activate
POST   /api/admin/modules/:id/deactivate
PUT    /api/admin/modules/:id/setup
GET    /api/admin/users             → User[]
PUT    /api/admin/users/:id/roles
GET    /api/admin/audit?limit=N     → AuditLog[]
GET    /api/admin/software          → Integration[]
POST   /api/admin/software
PUT    /api/admin/software/:id
DELETE /api/admin/software/:id
GET    /api/admin/software/:id/fields
PUT    /api/admin/software/:id/fields
```

#### Backup (Core — always active)
```
GET    /api/backup                  → Backup[]
POST   /api/backup/trigger          → { backupId }
GET    /api/backup/:id/status
GET    /api/backup/:id/download     ← Direct URL, not JSON
```

#### Gerätewartung (Optional module — check enabled status first)
```
GET    /api/modules/geraetewart/geraete?status=&search=&limit=&offset=  → { data, total }
GET    /api/modules/geraetewart/geraete/:id
POST   /api/modules/geraetewart/geraete
PUT    /api/modules/geraetewart/geraete/:id
GET    /api/modules/geraetewart/geraete/stats
GET    /api/modules/geraetewart/kategorien
GET    /api/modules/geraetewart/wartung
POST   /api/modules/geraetewart/import/sybos   ← multipart/form-data
```

#### Verwaltung (Optional module — check enabled status first)
```
GET    /api/modules/verwaltung/mitglieder?...   → { data, total }
GET    /api/modules/verwaltung/mitglieder/:id
POST   /api/modules/verwaltung/mitglieder
GET    /api/modules/verwaltung/mitglieder/stats
GET    /api/modules/verwaltung/taetigkeiten?...
POST   /api/modules/verwaltung/import/taetigkeiten  ← multipart/form-data
GET    /api/modules/verwaltung/stunden/auswertung?jahr=YYYY
```

#### Health Check
```
GET    /health   → { status, db, version, platform, timestamp }
```

### 4. Ollama / Local AI Model API (localhost:11434)

This project uses Ollama for local AI features. The Ollama REST API runs at `http://localhost:11434`.

**IMPORTANT for AI agents**: localhost:11434 is the Ollama API, NOT the FloriLAN backend.
- FloriLAN backend = `http://localhost:3001`
- Ollama API = `http://localhost:11434`

Do NOT route FloriLAN API calls to port 11434. Do NOT use Ollama as a mock for the FloriLAN backend.

Ollama API reference:
```
POST   http://localhost:11434/api/generate    ← Single-turn completion
POST   http://localhost:11434/api/chat        ← Multi-turn chat
GET    http://localhost:11434/api/tags        ← List available models
```

### 5. State Management (Zustand)

Three stores are defined in `florilan/src/store/index.ts`:

- **`useAuthStore`** — `{ user, isAuthenticated, setUser, logout }`
- **`useConfigStore`** — `{ config: AppConfig, isDarkMode, updateConfig, toggleDarkMode }`
- **`useModuleStore`** — `{ modules, setModules, isEnabled(moduleId: string): boolean }`

A fourth store exists for the Verwaltung module:
- **`useVerwaltungStore`** — `florilan/src/store/verwaltungStore.ts`

**Rules:**
- Always use `useConfigStore` to read `config.primaryColor` — never hardcode the brand color.
- Always use `useModuleStore().isEnabled(moduleId)` before rendering module-specific UI.
- Never create a new Zustand store without a corresponding entry in `florilan/src/store/index.ts`.

### 6. Module System

Each module has:
- A unique `moduleId` string (e.g., `'geraetewart'`, `'verwaltung'`, `'homepage'`, `'intern'`)
- A frontend entry at `florilan/src/modules/<moduleId>/index.ts`
- A backend entry at `florilan/backend/src/modules/optional/<moduleId>/index.ts`
- A route guard via `<ModuleRoute moduleId="...">` in `App.tsx`

Core modules (always active): `auth`, `admin`, `backup`
Optional modules (user-activatable): `intern`, `geraetewart`, `verwaltung`, `homepage`, `kleiderwart`, `atemschutz`

### 7. Routing

Routes are defined in `florilan/src/App.tsx`:
```
/                   → PublicWebsite (public)
/platform           → LandingPage (public)
/antrag             → MitgliedsantragForm (public)
/login              → LoginPage (public)
/intern/*           → InternDashboard (protected, module: intern)
/geraetewartung/*   → GeraetewartungDashboard (protected, module: geraetewart)
/verwaltung/*       → VerwaltungDashboard (protected, module: verwaltung)
/admin/*            → AdminDashboard (protected, roles: ['admin'])
/redaktion/*        → RedaktionDashboard (protected, roles: ['admin','redakteur'], module: homepage)
```

### 8. User Roles

Roles are stored as a string array on the user object (`user.roles: string[]`).
```
'admin'         → Full system access
'verwaltung'    → Member management, hours, certificates
'geraetewart'   → Equipment inventory, inspections, maintenance
'redakteur'     → Website news, articles
'kleiderwart'   → Clothing inventory
'atemschutz'    → Breathing apparatus management
'mitglied'      → Basic dashboard access (default)
```

### 9. TypeScript Conventions

- All shared types are in `florilan/src/types/index.ts`. Add new shared types there.
- Use `interface` for object shapes, `type` for unions and aliases.
- Never use `any` except in API response handling where the backend shape is unknown.
- Component props interfaces are defined inline in the same file as the component.
- All API functions must be typed with a generic return type: `api.get<MyType>(path)`.

### 10. Environment Variables

Frontend (prefix `VITE_`):
```
VITE_API_URL   ← Backend URL in production (empty = use Vite proxy in dev)
```

Backend:
```
PORT                    (default: 3001)
NODE_ENV
DB_HOST                 (default: localhost)
DB_PORT                 (default: 5432)
DB_NAME                 (default: florilan)
DB_USER                 (default: florilan)
DB_PASSWORD
JWT_SECRET
JWT_EXPIRES_IN          (default: 24h)
JWT_REFRESH_EXPIRES_IN  (default: 7d)
AZURE_CLIENT_ID
AZURE_TENANT_ID
AZURE_CLIENT_SECRET
AZURE_REDIRECT_URI
FFAGENT_API_URL
FFAGENT_WEB_API_TOKEN
FFAGENT_WEB_API_KEY
FFAGENT_ACCESS_TOKEN
FRONTEND_URL            (default: http://localhost:5173)
UPLOAD_DIR
BACKUP_DIR
```

### 11. Third-Party Integrations

| System | Purpose | Config location |
|---|---|---|
| FF-Agent | Incident data, vehicle status | `config.ffAgent.*` in AppConfig |
| SyBOS | Equipment & member data import (CSV/Excel) | Import endpoints in geraetewart + verwaltung modules |
| MP-Feuer | External training management | `config.mpFeuerUrl` in AppConfig |
| Azure AD / Microsoft 365 | SSO login | `config.azure.*` in AppConfig |
| Fireplan, EDP, Eurocommand, Feueron, TetraControl | Software integrations | Admin → Integration tab |

---

## [Quick Reference: Do This, Not That]

| Situation | Correct | Wrong |
|---|---|---|
| Make an API call | `api.get<T>('/api/...')` | `fetch('/api/...')` directly |
| Read brand color | `var(--color-primary)` | `#CC0000` hardcoded |
| Apply dark mode | `var(--bg-surface)` | `#ffffff` hardcoded |
| Add spacing | `var(--space-4)` | `16px` hardcoded |
| Style a component | Global CSS class + inline style | New CSS file / CSS module |
| Check module active | `useModuleStore().isEnabled('id')` | Assume always active |
| Read user config | `useConfigStore().config` | Local state copy |
| Add a type | `florilan/src/types/index.ts` | Inline in component |
| Add an API call | `florilan/src/api/client.ts` | New fetch file |
