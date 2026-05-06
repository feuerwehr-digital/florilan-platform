# FloriLAN — Cleanup & Restructure Plan
> Generated: 2026-04-11 | Based on deep static analysis of the full codebase.

---

## Executive Summary

The codebase is architecturally sound but has accumulated several layers of technical debt:

1. **Redis is declared as a dependency in `docker-compose.yml` but is never used anywhere in the code** — it was planned but never implemented. It must be removed.
2. **Adminer** (a PHP-based DB admin UI) is included in Docker Compose — it should be replaced with **pgAdmin 4** which is far more capable.
3. **Mojibake encoding corruption** exists in every backend source file (e.g. `Ã¢â€â‚¬` instead of `─`). This is a UTF-8 → Latin-1 double-encoding bug in the source files themselves.
4. **Duplicate module re-export pattern**: every optional module has a thin re-export file at `backend/src/modules/<id>/index.ts` that just re-exports from `backend/src/modules/optional/<id>/index.ts` — but the `optional/` subdirectory doesn't actually exist yet. The pattern is inconsistent.
5. **Duplicate frontend pages**: components exist in both `src/pages/` and `src/modules/` for the same routes (e.g. `GeraetewartungDashboard`, `VerwaltungDashboard`, `InternDashboard`). `App.tsx` imports from `src/modules/` but `src/pages/` is a dead copy.
6. **Root-level junk files**: `fetch.js`, `fetch.mjs`, `parse.mjs`, `test.mjs`, `test2.mjs`, `fix-variables.mjs`, `update-admin-setup.js`, `update-admin-setup.mjs`, `vite_err.txt`, `wiki_dump.html` are all development/debug artifacts that should be deleted.
7. **O(n) bcrypt scan** in `POST /api/auth/refresh`: the code fetches ALL refresh tokens and bcrypt-compares each one. This is a security and performance disaster at scale.
8. **Missing optional module backends**: `intern`, `kleiderwart`, `atemschutz`, and `homepage` have stub backend modules with `router: undefined`. They need real implementations.
9. **Duplicate `adminApi` methods** in `src/api/client.ts`: `getSoftware`/`getIntegrations`, `createSoftware`/`createIntegration`, etc. are exact duplicates pointing to the same endpoints.
10. **No job queue**: The backup system uses fire-and-forget async. A proper job queue (`pg-boss`) would give retries, status tracking, and scheduled backups — all without Redis.
11. **Backend Dockerfile** runs `npm run dev` (tsx watch) in production — it needs a proper production build stage.
12. **No frontend production Dockerfile** — the Docker Compose frontend service uses `node:20-alpine` and runs `npm run dev`. A production build should use Nginx to serve the Vite static output.

---

## Tool Decisions

| Current Tool | Status | Replacement / Action |
|---|---|---|
| **Redis** | ❌ Remove | Never used. Delete from `docker-compose.yml` and `backend` `depends_on`. |
| **Adminer** | ⚠️ Replace | Replace with **pgAdmin 4** (`dpage/pgadmin4`) — far more capable, supports query history, ERD, explain plans. |
| **node-cron** | ✅ Keep | Still useful for lightweight scheduled triggers (e.g. nightly backup cron). |
| **pg-boss** | ➕ Add | PostgreSQL-native job queue. Replaces the need for Redis. Gives durable job storage, retries, scheduled jobs, and concurrency control — all in the existing PostgreSQL instance. No new infrastructure. |
| **tsx watch** (dev) | ✅ Keep for dev | Fine for development. |
| **tsc + node dist/** (prod) | ✅ Keep for prod | The backend Dockerfile must use `npm run build && npm start` instead of `npm run dev`. |
| **Nginx** | ➕ Add | Frontend production container should use `nginx:alpine` to serve the Vite build output. |
| **PostgreSQL 16** | ✅ Keep | Excellent choice. No change needed. |
| **JWT + bcryptjs** | ✅ Keep | But fix the O(n) refresh token scan (see Phase 4). |
| **@azure/msal-node** | ✅ Keep | SSO is a valid requirement. |
| **archiver** | ✅ Keep | Used for ZIP backup creation. Works well. |
| **multer** | ✅ Keep | File upload handling for SyBOS imports. |
| **xlsx** | ✅ Keep | Excel parsing for SyBOS/Verwaltung imports. |
| **zod** | ✅ Keep | Add more validation schemas — currently underused. |

---

## Phase 1 — Infrastructure Cleanup

**Goal**: Remove Redis, replace Adminer with pgAdmin 4, fix the backend Dockerfile, add a frontend production Dockerfile.

### 1.1 — `docker-compose.yml`

- **Remove** the `redis` service entirely.
- **Remove** `redis: condition: service_healthy` from `backend.depends_on`.
- **Remove** the `redis` environment variable references from `backend`.
- **Replace** `adminer` service with `pgAdmin 4`:

```yaml
pgadmin:
  image: dpage/pgadmin4:latest
  container_name: florilan-pgadmin
  restart: unless-stopped
  depends_on:
    - db
  ports:
    - "8080:80"
  environment:
    PGADMIN_DEFAULT_EMAIL: admin@florilan.local
    PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD:-florilan_admin}
  volumes:
    - pgadmin_data:/var/lib/pgadmin
```

- **Fix** the `frontend` service to use a production build with Nginx (see Phase 11).
- **Add** `pgadmin_data` to the `volumes` section.

### 1.2 — Backend `Dockerfile`

Replace the single-stage dev Dockerfile with a proper multi-stage build:

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS production
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/db ./db
EXPOSE 3001
CMD ["node", "dist/server.js"]
```

### 1.3 — Frontend `Dockerfile` (new file)

Create `Dockerfile` at the root of the frontend workspace:

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Create `nginx.conf`:

```nginx
server {
  listen 80;
  root /usr/share/nginx/html;
  index index.html;

  # SPA fallback
  location / {
    try_files $uri $uri/ /index.html;
  }

  # Proxy API to backend
  location /api/ {
    proxy_pass http://backend:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }

  location /health {
    proxy_pass http://backend:3001;
  }
}
```

---

## Phase 2 — Backend Module Structure Consolidation

**Goal**: Eliminate the confusing double-indirection re-export pattern. Flatten the module structure.

### Current (broken) pattern:
```
backend/src/modules/geraetewart/index.ts
  → re-exports from ../optional/geraetewart/index.ts   ← this path doesn't exist!
backend/src/modules/verwaltung/index.ts
  → re-exports from ../optional/verwaltung/index.ts    ← this path doesn't exist!
```

The `optional/` subdirectory is referenced but never created. The actual implementations are in `backend/src/modules/core/` for core modules, but optional modules have no real backend yet.

### Target structure:
```
backend/src/modules/
├── registry.ts              ← unchanged
├── core/
│   ├── auth/index.ts        ← unchanged
│   ├── admin/index.ts       ← unchanged
│   └── backup/index.ts      ← unchanged
├── optional/
│   ├── geraetewart/index.ts ← move actual implementation here
│   ├── verwaltung/index.ts  ← move actual implementation here
│   ├── intern/index.ts      ← new implementation
│   ├── homepage/index.ts    ← new implementation
│   ├── kleiderwart/index.ts ← new implementation
│   └── atemschutz/index.ts  ← new implementation
```

**Delete** the thin re-export shim files at:
- `backend/src/modules/geraetewart/index.ts`
- `backend/src/modules/verwaltung/index.ts`
- `backend/src/modules/intern/index.ts`
- `backend/src/modules/kleiderwart/index.ts`
- `backend/src/modules/atemschutz/index.ts`
- `backend/src/modules/homepage/index.ts`
- `backend/src/modules/auth/index.ts`
- `backend/src/modules/admin/index.ts`
- `backend/src/modules/backup/index.ts`

**Update** `backend/src/server.ts` to import directly from the correct paths.

**Register all optional modules** in `server.ts`:
```typescript
import { internModule } from './modules/optional/intern/index.ts';
import { homepageModule } from './modules/optional/homepage/index.ts';
import { kleiderwartModule } from './modules/optional/kleiderwart/index.ts';
import { atemschutzModule } from './modules/optional/atemschutz/index.ts';

[authModule, adminModule, backupModule,
 geraetewartModule, verwaltungModule,
 internModule, homepageModule, kleiderwartModule, atemschutzModule
].forEach(registerModule);
```

---

## Phase 3 — Fix Mojibake Encoding

**Problem**: Every backend source file has UTF-8 box-drawing characters (─, ✓, ✗, 🔥, etc.) corrupted into Latin-1 mojibake sequences like `Ã¢â€â‚¬Ã¢â€â‚¬`.

**Root cause**: The files were likely saved as UTF-8 but read/displayed as Latin-1 at some point, then re-saved with the corrupted bytes.

**Fix**: Run the existing [`scripts/fix-mojibake.mjs`](scripts/fix-mojibake.mjs) script against all backend source files, then verify the output is clean. The script already exists — it just needs to be applied to `backend/src/**/*.ts`.

**After fixing**, replace all comment separators with clean ASCII:
```typescript
// ─── Section Name ──────────────────────────────────────────────────────────
```

---

## Phase 4 — Fix O(n) Refresh Token Scan

**Problem** in [`backend/src/modules/core/auth/index.ts`](backend/src/modules/core/auth/index.ts:99):

```typescript
// CURRENT — fetches ALL tokens, bcrypt-compares each one
const tokenResult = await query(
  `SELECT rt.*, u.email, u.roles, u.display_name 
   FROM refresh_tokens rt 
   JOIN users u ON u.id = rt.user_id
   WHERE rt.expires_at > NOW()`  // ← no WHERE on token value!
);
let found = null;
for (const row of tokenResult.rows) {
  const match = await bcrypt.compare(refreshToken, row.token_hash);
  if (match) { found = row; break; }
}
```

This is O(n) bcrypt comparisons across ALL active refresh tokens in the system. With 100 users × 3 sessions each = 300 bcrypt operations per refresh call.

**Fix**: Store a **non-secret lookup prefix** alongside the hash. The refresh token format becomes `<uuid>.<secret>` where `uuid` is stored in plaintext for indexed lookup, and `secret` is bcrypt-hashed.

```sql
-- Migration: add token_id column
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS token_id UUID DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX IF NOT EXISTS idx_refresh_tokens_token_id ON refresh_tokens(token_id);
```

```typescript
// New token format: "tokenId.secret"
async function createRefreshToken(userId: string): Promise<string> {
  const tokenId = uuidv4();
  const secret = uuidv4();
  const hash = await bcrypt.hash(secret, 10);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await query(
    'INSERT INTO refresh_tokens (token_id, user_id, token_hash, expires_at) VALUES ($1, $2, $3, $4)',
    [tokenId, userId, hash, expiresAt]
  );
  return `${tokenId}.${secret}`;
}

// Refresh: O(1) lookup by tokenId
router.post('/refresh', async (req, res) => {
  const [tokenId, secret] = req.body.refreshToken?.split('.') ?? [];
  if (!tokenId || !secret) { res.status(400).json({ error: '...' }); return; }
  
  const result = await query(
    `SELECT rt.*, u.email, u.roles FROM refresh_tokens rt
     JOIN users u ON u.id = rt.user_id
     WHERE rt.token_id = $1 AND rt.expires_at > NOW()`,
    [tokenId]
  );
  const row = result.rows[0];
  if (!row || !(await bcrypt.compare(secret, row.token_hash))) {
    res.status(401).json({ error: 'Refresh-Token ungültig' }); return;
  }
  // ... rotate token
});
```

---

## Phase 5 — Add pg-boss Job Queue

**Goal**: Replace fire-and-forget async backup with a durable, retryable job queue — without adding Redis.

**Why pg-boss**: It uses PostgreSQL as its backing store (the DB we already have). It provides:
- Durable job storage (survives restarts)
- Automatic retries with backoff
- Scheduled/cron jobs
- Job status tracking
- Concurrency control

**Installation**:
```bash
cd backend && npm install pg-boss
npm install --save-dev @types/pg-boss  # if needed
```

**Usage pattern**:

```typescript
// backend/src/jobs/index.ts
import PgBoss from 'pg-boss';
import { config } from '../config.ts';

export const boss = new PgBoss({
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
});

// Register job handlers
export async function startJobQueue(): Promise<void> {
  await boss.start();
  
  // Backup job handler
  await boss.work('backup', async (job) => {
    await createBackup(job.data.backupId, job.data.userId);
  });
  
  // Schedule nightly backup at 02:00
  await boss.schedule('nightly-backup', '0 2 * * *', {});
}
```

**Update** `server.ts` to call `startJobQueue()` on startup.

**Update** `POST /api/backup/trigger` to use `boss.send('backup', { backupId, userId })` instead of fire-and-forget.

---

## Phase 6 — Implement Missing Optional Module Backends

**Goal**: Give `intern`, `kleiderwart`, `atemschutz`, and `homepage` real backend implementations.

### 6.1 — `intern` module

The intern module is primarily a frontend dashboard. The backend needs:
- `GET /api/modules/intern/announcements` — announcements/news for members
- `POST /api/modules/intern/announcements` — create announcement (admin/redakteur)
- `GET /api/modules/intern/events` — calendar events
- `POST /api/modules/intern/events` — create event

New DB migration: `db/modules/intern/001_intern.sql`

### 6.2 — `homepage` module

The homepage module already has a rich frontend (6 themes, CMS). The backend needs:
- `GET /api/modules/homepage/articles` — list published articles
- `POST /api/modules/homepage/articles` — create article (redakteur)
- `PUT /api/modules/homepage/articles/:id` — update article
- `DELETE /api/modules/homepage/articles/:id` — delete article
- `GET /api/modules/homepage/config` — homepage theme/config
- `PUT /api/modules/homepage/config` — update homepage config

New DB migration: `db/modules/homepage/001_homepage.sql`

### 6.3 — `kleiderwart` module

- `GET /api/modules/kleiderwart/items` — clothing inventory
- `POST /api/modules/kleiderwart/items` — add item
- `PUT /api/modules/kleiderwart/items/:id` — update item
- `GET /api/modules/kleiderwart/assignments` — who has what
- `POST /api/modules/kleiderwart/assignments` — assign item to member

New DB migration: `db/modules/kleiderwart/001_kleiderwart.sql`

### 6.4 — `atemschutz` module

- `GET /api/modules/atemschutz/traeger` — AGT (Atemschutzgeräteträger) list
- `POST /api/modules/atemschutz/traeger` — add AGT
- `GET /api/modules/atemschutz/pruefungen` — G26 medical checks
- `POST /api/modules/atemschutz/pruefungen` — log G26 check
- `GET /api/modules/atemschutz/geraete` — breathing apparatus inventory

New DB migration: `db/modules/atemschutz/001_atemschutz.sql`

---

## Phase 7 — Frontend: Consolidate Duplicate Pages

**Problem**: The same components exist in two places:

| Component | `src/modules/` | `src/pages/` | Used by App.tsx |
|---|---|---|---|
| `GeraetewartungDashboard` | ✅ `src/modules/geraetewart/` | ✅ `src/pages/geraetewartung/` | `src/modules/` |
| `VerwaltungDashboard` | ✅ `src/modules/verwaltung/` | ✅ `src/pages/verwaltung/` | `src/modules/` |
| `InternDashboard` | ✅ `src/modules/intern/` | ✅ `src/pages/intern/` | `src/modules/` |
| `LoginPage` | ✅ `src/modules/auth/` | ✅ `src/pages/auth/` | `src/pages/` |
| `PublicWebsite` | ✅ `src/modules/homepage/` | ✅ `src/pages/public/` | `src/pages/` |
| `AdminModuleSetupPage` | ✅ `src/modules/admin/` | ✅ `src/pages/admin/` | `src/pages/` |
| `ModuleInitializationPage` | ✅ `src/modules/admin/` | ✅ `src/pages/admin/` | `src/modules/` |
| `RedaktionDashboard` | ✅ `src/modules/homepage/` | ✅ `src/pages/redaktion/` | `src/modules/` |

**Fix**: Delete the entire `src/pages/` directory. Update `App.tsx` to import everything from `src/modules/`. The canonical location for all page components is `src/modules/<moduleId>/`.

Also note: `BavarianRankBadge` and `MitgliederDetailView` exist in both `src/components/verwaltung/` and `src/modules/verwaltung/`. Delete the copies in `src/components/verwaltung/` — the module-local versions are canonical.

Similarly, `BackupTab`, `ModuleManagerTab`, `SoftwareManagerTab` exist in both `src/components/admin/` and `src/modules/admin/`. Delete the copies in `src/components/admin/`.

---

## Phase 8 — Remove Root-Level Junk Files

**Delete** the following files from the project root:

| File | Reason |
|---|---|
| [`fetch.js`](fetch.js) | Debug/test script |
| [`fetch.mjs`](fetch.mjs) | Debug/test script |
| [`fix-variables.mjs`](fix-variables.mjs) | One-time migration script, already run |
| [`parse.mjs`](parse.mjs) | Debug/test script |
| [`test.mjs`](test.mjs) | Debug/test script |
| [`test2.mjs`](test2.mjs) | Debug/test script |
| [`update-admin-setup.js`](update-admin-setup.js) | One-time migration script |
| [`update-admin-setup.mjs`](update-admin-setup.mjs) | One-time migration script |
| [`vite_err.txt`](vite_err.txt) | Error log artifact |
| [`wiki_dump.html`](wiki_dump.html) | Reference dump, not source code |
| [`MIGRATION-COMPLETED.md`](MIGRATION-COMPLETED.md) | Migration note, move to `docs/` if needed |
| [`src/assets/react.svg`](src/assets/react.svg) | Vite template artifact |
| [`src/assets/vite.svg`](src/assets/vite.svg) | Vite template artifact |
| [`src/App.css`](src/App.css) | Vite template artifact (all styles are in `index.css`) |

---

## Phase 9 — Fix Duplicate `adminApi` Methods

In [`src/api/client.ts`](src/api/client.ts:148), the following methods are exact duplicates:

```typescript
// DUPLICATES — remove these aliases:
getIntegrations    → same as getSoftware
createIntegration  → same as createSoftware
updateIntegration  → same as updateSoftware
deleteIntegration  → same as deleteSoftware
getIntegrationFields   → same as getSoftwareFields
updateIntegrationFields → same as updateSoftwareFields
```

**Fix**: Remove the `*Integration` aliases. Update any component that uses `adminApi.getIntegrations()` to use `adminApi.getSoftware()` instead.

Also add proper TypeScript types to the API client instead of `any`:

```typescript
// Replace:
getModules: () => api.get<any[]>('/api/admin/modules'),
// With:
getModules: () => api.get<Module[]>('/api/admin/modules'),
```

---

## Phase 10 — Frontend: Error Boundaries & React Query DevTools

### 10.1 — Error Boundaries

Add a global error boundary in [`src/main.tsx`](src/main.tsx) to catch unhandled React errors:

```tsx
// src/components/ErrorBoundary.tsx
import { Component, type ReactNode } from 'react';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="page-container">
          <div className="alert alert-danger">
            Ein unerwarteter Fehler ist aufgetreten. Bitte Seite neu laden.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
```

### 10.2 — React Query DevTools (dev only)

Add `@tanstack/react-query-devtools` for development:

```bash
npm install --save-dev @tanstack/react-query-devtools
```

```tsx
// src/main.tsx
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// Inside QueryClientProvider:
{import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
```

### 10.3 — QueryClient in main.tsx

Currently there is no `QueryClientProvider` visible in `App.tsx` or `main.tsx`. Verify it exists and if not, add it:

```tsx
// src/main.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});
```

---

## Phase 11 — Docker: Production Frontend

Update `docker-compose.yml` frontend service to use the new Nginx-based Dockerfile:

```yaml
frontend:
  build:
    context: .
    dockerfile: Dockerfile
    target: production
  container_name: florilan-frontend
  restart: unless-stopped
  depends_on:
    - backend
  ports:
    - "80:80"
  environment:
    # No VITE_ vars needed at runtime — baked into build
```

Add a `docker-compose.dev.yml` override for development:

```yaml
# docker-compose.dev.yml — override for local development
services:
  frontend:
    image: node:20-alpine
    working_dir: /app
    volumes:
      - ./:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    command: sh -c "npm install && npm run dev -- --host"
    environment:
      NODE_ENV: development
      VITE_API_URL: ""
  
  backend:
    build:
      context: ./backend
      target: builder  # Use builder stage for dev (has tsx)
    command: npm run dev
    volumes:
      - ./backend:/app
      - /app/node_modules
```

---

## Phase 12 — Update AGENTS.md and Docs

After all phases are complete:

1. **Update [`AGENTS.md`](AGENTS.md)**:
   - Remove Redis from the infrastructure table
   - Update module structure to reflect the new `optional/` layout
   - Add pg-boss to the backend dependency table
   - Update the file structure diagram
   - Add the new API endpoints for `intern`, `homepage`, `kleiderwart`, `atemschutz`

2. **Update [`docs/STRUCTURE.md`](docs/STRUCTURE.md)**:
   - Reflect the consolidated `src/modules/` structure (no more `src/pages/`)
   - Document the new `backend/src/modules/optional/` pattern

3. **Update [`docs/PROJECT_SPEC.md`](docs/PROJECT_SPEC.md)**:
   - Add pg-boss job queue architecture
   - Document the refresh token format change

---

## Implementation Order & Dependencies

```mermaid
graph TD
    P3[Phase 3: Fix Encoding] --> P2[Phase 2: Module Structure]
    P2 --> P6[Phase 6: Optional Module Backends]
    P4[Phase 4: Fix Token Refresh] --> P6
    P5[Phase 5: pg-boss Job Queue] --> P6
    P1[Phase 1: Infrastructure] --> P11[Phase 11: Docker Production]
    P7[Phase 7: Consolidate Pages] --> P9[Phase 9: Fix API Duplicates]
    P8[Phase 8: Remove Junk Files]
    P9 --> P10[Phase 10: Error Boundaries]
    P6 --> P12[Phase 12: Update Docs]
    P10 --> P12
    P11 --> P12
```

---

## File Change Summary

### Files to DELETE
- `docker-compose.yml` → Redis service block
- `fetch.js`, `fetch.mjs`, `fix-variables.mjs`, `parse.mjs`, `test.mjs`, `test2.mjs`
- `update-admin-setup.js`, `update-admin-setup.mjs`, `vite_err.txt`, `wiki_dump.html`
- `src/App.css`, `src/assets/react.svg`, `src/assets/vite.svg`
- `src/pages/` (entire directory — all duplicates of `src/modules/`)
- `src/components/admin/BackupTab.tsx`, `src/components/admin/ModuleManagerTab.tsx`, `src/components/admin/SoftwareManagerTab.tsx`
- `src/components/verwaltung/BavarianRankBadge.tsx`, `src/components/verwaltung/MitgliederDetailView.tsx`
- `backend/src/modules/auth/index.ts` (thin re-export shim)
- `backend/src/modules/admin/index.ts` (thin re-export shim)
- `backend/src/modules/backup/index.ts` (thin re-export shim)
- `backend/src/modules/geraetewart/index.ts` (thin re-export shim)
- `backend/src/modules/verwaltung/index.ts` (thin re-export shim)
- `backend/src/modules/intern/index.ts` (stub)
- `backend/src/modules/kleiderwart/index.ts` (stub)
- `backend/src/modules/atemschutz/index.ts` (stub)
- `backend/src/modules/homepage/index.ts` (stub)

### Files to CREATE
- `Dockerfile` (frontend, multi-stage Nginx)
- `nginx.conf` (frontend Nginx config)
- `docker-compose.dev.yml` (dev override)
- `backend/src/jobs/index.ts` (pg-boss job queue)
- `backend/src/modules/optional/intern/index.ts`
- `backend/src/modules/optional/homepage/index.ts`
- `backend/src/modules/optional/kleiderwart/index.ts`
- `backend/src/modules/optional/atemschutz/index.ts`
- `db/modules/intern/001_intern.sql`
- `db/modules/homepage/001_homepage.sql`
- `db/modules/kleiderwart/001_kleiderwart.sql`
- `db/modules/atemschutz/001_atemschutz.sql`
- `db/core/008_refresh_token_id.sql` (migration for Phase 4)
- `src/components/ErrorBoundary.tsx`

### Files to MODIFY
- `docker-compose.yml` (remove Redis, replace Adminer, update frontend service)
- `backend/Dockerfile` (multi-stage production build)
- `backend/package.json` (add pg-boss)
- `backend/src/server.ts` (fix imports, register all modules, start job queue)
- `backend/src/modules/core/auth/index.ts` (fix O(n) token scan)
- `backend/src/modules/core/backup/index.ts` (use pg-boss)
- All `backend/src/**/*.ts` (fix mojibake encoding)
- `src/App.tsx` (update imports after page consolidation)
- `src/api/client