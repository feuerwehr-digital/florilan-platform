# FloriLAN Design System — Roo Code Rules
> Enforced Do/Don't list for every component written or modified in this project.
> Source of truth: `florilan/src/index.css` and `florilan/AGENTS.md`.
> **Read this file before writing a single line of JSX.**

---

## 1. Styling Engine

### DO
- **Always style with CSS custom properties** (`var(--token-name)`) for all colors, spacing, radii, shadows, and transitions.
- **Always use the pre-built utility classes** from `florilan/src/index.css` for common patterns (`.card`, `.btn`, `.badge`, `.form-input`, `.table`, `.stat-card`, etc.).
- **Always use inline `style={{}}` props** for component-specific one-off values that are not covered by a utility class.
- **Always reference `var(--color-primary)`** for the brand color — it is dynamic and changes per organization.

### DON'T
- **Never install or import Tailwind CSS.** It is not in this project and must not be added.
- **Never create a new `.css` file or CSS module** for a component. All styles live in `florilan/src/index.css` or inline.
- **Never hardcode a color hex value** in a component (`#CC0000`, `#ffffff`, `#111111`, etc.). Always use a CSS variable.
- **Never hardcode a pixel spacing value** (`margin: 16px`, `padding: 24px`). Always use `var(--space-N)`.
- **Never hardcode a border-radius value.** Always use `var(--border-radius)`, `var(--border-radius-lg)`, etc.

---

## 2. Color Usage

### DO
```tsx
// Primary brand color (dynamic per org)
style={{ color: 'var(--color-primary)' }}
style={{ background: 'var(--color-primary)' }}
style={{ borderColor: 'var(--color-primary)' }}

// Muted primary (active nav bg, badge bg, hover bg)
style={{ background: 'var(--color-primary-muted)' }}

// Surfaces
style={{ background: 'var(--bg-surface)' }}      // card / panel
style={{ background: 'var(--bg-surface-2)' }}    // table header, secondary
style={{ background: 'var(--bg-surface-3)' }}    // hover, skeleton, tag

// Text
style={{ color: 'var(--text-primary)' }}
style={{ color: 'var(--text-secondary)' }}
style={{ color: 'var(--text-muted)' }}

// Semantic
style={{ color: 'var(--color-success)' }}   // #22c55e
style={{ color: 'var(--color-warning)' }}   // #f59e0b
style={{ color: 'var(--color-danger)' }}    // #ef4444
style={{ color: 'var(--color-info)' }}      // #3b82f6
```

### DON'T
```tsx
// WRONG — hardcoded hex
style={{ color: '#CC0000' }}
style={{ background: '#ffffff' }}
style={{ color: '#555555' }}

// WRONG — Tailwind classes (not installed)
className="text-red-600 bg-white text-gray-500"

// WRONG — hardcoded rgba without a variable
style={{ background: 'rgba(204, 0, 0, 0.12)' }}  // use var(--color-primary-muted)
```

---

## 3. Spacing

### DO
```tsx
style={{ padding: 'var(--space-6)' }}          // 24px
style={{ gap: 'var(--space-4)' }}              // 16px
style={{ marginBottom: 'var(--space-8)' }}     // 32px
style={{ padding: 'var(--space-3) var(--space-6)' }}  // 12px 24px
```

### DON'T
```tsx
style={{ padding: '24px' }}
style={{ gap: '16px' }}
style={{ marginBottom: '32px' }}
```

---

## 4. Typography

### DO
```tsx
// Font sizes
style={{ fontSize: 'var(--font-size-sm)' }}    // 14px — most UI text
style={{ fontSize: 'var(--font-size-xs)' }}    // 12px — labels, badges
style={{ fontSize: 'var(--font-size-3xl)' }}   // 30px — page titles

// Font weights
style={{ fontWeight: 600 }}   // semibold — section headers, active nav
style={{ fontWeight: 700 }}   // bold — titles
style={{ fontWeight: 800 }}   // extrabold — stat values, page titles

// Font family
style={{ fontFamily: 'var(--font-sans)' }}     // Inter (already set on body)
```

### DON'T
```tsx
style={{ fontSize: '14px' }}
style={{ fontSize: '0.875rem' }}
// Never set font-family inline unless using --font-mono for code blocks
```

---

## 5. Component Patterns

### Cards
```tsx
// DO — use the .card class
<div className="card">...</div>

// DO — glass variant for overlays
<div className="card card-glass">...</div>

// DON'T — recreate card styles inline
<div style={{ background: 'white', borderRadius: 16, padding: 24, boxShadow: '...' }}>
```

### Buttons
```tsx
// DO — use semantic button classes
<button className="btn btn-primary">Speichern</button>
<button className="btn btn-secondary">Abbrechen</button>
<button className="btn btn-ghost">Mehr</button>
<button className="btn btn-danger">Löschen</button>
<button className="btn btn-primary btn-sm">Klein</button>
<button className="btn btn-primary btn-lg">Groß</button>
<button className="btn-icon"><SomeIcon size={18} /></button>

// DON'T — style buttons from scratch
<button style={{ background: '#CC0000', color: 'white', borderRadius: 10, padding: '10px 20px' }}>
```

### Form Inputs
```tsx
// DO
<div className="form-group">
  <label className="form-label">Feldname</label>
  <input className="form-input" type="text" />
</div>

// Search inputs
<div className="search-wrapper">
  <Search size={16} className="search-icon" />
  <input className="search-input" type="search" placeholder="Suchen..." />
</div>

// DON'T — custom input styles
<input style={{ border: '1px solid #e5e5e5', borderRadius: 10, padding: '10px 14px' }} />
```

### Badges / Status Pills
```tsx
// DO
<span className="badge badge-red">admin</span>
<span className="badge badge-green">Aktiv</span>
<span className="badge badge-yellow">Jugend</span>
<span className="badge badge-blue">Verwaltung</span>
<span className="badge badge-gray">Inaktiv</span>
<span className="badge badge-purple">Redakteur</span>

// DON'T — inline badge styles
<span style={{ background: 'rgba(204,0,0,0.12)', color: '#CC0000', borderRadius: 9999, padding: '2px 10px' }}>
```

### Tables
```tsx
// DO
<div className="table-container">
  <table className="table">
    <thead><tr><th>Spalte</th></tr></thead>
    <tbody><tr><td>Wert</td></tr></tbody>
  </table>
</div>

// DON'T — custom table styles
<table style={{ width: '100%', borderCollapse: 'collapse' }}>
```

### Stat Cards
```tsx
// DO
<div className="stat-card">
  <div className="stat-icon stat-icon-red">
    <SomeIcon size={22} />
  </div>
  <div>
    <div className="stat-value">42</div>
    <div className="stat-label">Mitglieder</div>
  </div>
</div>

// Available icon color variants: stat-icon-red, stat-icon-green, stat-icon-blue,
//                                 stat-icon-yellow, stat-icon-purple
```

### Alerts
```tsx
// DO
<div className="alert alert-danger"><AlertIcon size={16} />Fehlermeldung</div>
<div className="alert alert-warning"><WarnIcon size={16} />Warnung</div>
<div className="alert alert-success"><CheckIcon size={16} />Erfolg</div>
```

### Page Structure
```tsx
// DO — every protected page must use this structure
<div className="page-container">
  <div className="page-header">
    <h2 className="page-title">Seitentitel</h2>
    <p className="page-subtitle">Kurze Beschreibung</p>
  </div>
  {/* content */}
</div>
```

### Grid Layouts
```tsx
// DO — use grid utility classes
<div className="grid-2">...</div>   // 2 columns
<div className="grid-3">...</div>   // 3 columns
<div className="grid-4">...</div>   // 4 columns
<div className="grid-auto">...</div> // auto-fill, min 280px
<div className="grid-stat">...</div> // stat cards, min 220px

// DON'T — custom grid styles
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
```

### Flex Layouts
```tsx
// DO — use flex utility classes
<div className="flex items-center gap-4">...</div>
<div className="flex items-center justify-between">...</div>
<div className="flex-col gap-6">...</div>

// DON'T — inline flex for common patterns
<div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
```

---

## 6. Icons

### DO
- **Always use `lucide-react`** for icons. It is the only icon library in this project.
- **Always set `size` prop** explicitly. Standard sizes: `14`, `16`, `18`, `20`, `22`, `24`, `32`, `48`.
- **Always pair icons with text** using `gap: var(--space-2)` or the `.flex.items-center.gap-2` pattern.

```tsx
import { Flame, Wrench, Users } from 'lucide-react';

<Flame size={20} />
<div className="flex items-center gap-2"><Wrench size={16} /> Gerätewartung</div>
```

### DON'T
- **Never import from `react-icons`, `heroicons`, `@phosphor-icons`, or any other icon library.**
- **Never use emoji as icons** in UI components (only acceptable in empty states).
- **Never use `<img>` for icons** unless it is a logo/brand asset.

---

## 7. Animations

### DO
- **Always use `framer-motion`** for enter/exit animations and transitions.
- Use `motion.div` with `initial`, `animate`, `exit` props.
- Standard page transition: `initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}`
- Standard list item: `initial={{ opacity: 0 }} animate={{ opacity: 1 }}`
- Use `AnimatePresence` for conditional rendering with exit animations.

```tsx
import { motion, AnimatePresence } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, x: 10 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.2 }}
>
  {content}
</motion.div>
```

### DON'T
- **Never use CSS `@keyframes` animations** for component transitions (only the global shimmer/pulse in `index.css` is acceptable).
- **Never use `react-spring`, `gsap`, or any other animation library.**

---

## 8. Dark Mode

### DO
- **Always use CSS variables** — they automatically switch between light and dark values.
- The theme is toggled by setting `data-theme="dark"` on `document.documentElement`.
- Read the current mode from `useConfigStore().isDarkMode` if you need conditional logic.

```tsx
// This automatically works in both modes:
style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}

// If you need conditional logic:
const { isDarkMode } = useConfigStore();
style={{ background: isDarkMode ? '#1a1a1a' : 'white' }}  // only when var() is insufficient
```

### DON'T
- **Never use `prefers-color-scheme` media queries** in component code.
- **Never hardcode dark-mode colors** without a corresponding light-mode fallback.

---

## 9. API & Data Fetching

### DO
- **Always import from `florilan/src/api/client.ts`** for all HTTP calls.
- **Always use the named API namespaces**: `authApi`, `adminApi`, `geraetewartApi`, `verwaltungApi`, `backupApi`.
- **Always use `@tanstack/react-query`** (`useQuery`, `useMutation`) for data fetching in components.
- **Always use `react-hot-toast`** (`toast.success()`, `toast.error()`) for user feedback after mutations.

```tsx
import { useQuery } from '@tanstack/react-query';
import { geraetewartApi } from '../../api/client';
import toast from 'react-hot-toast';

const { data, isLoading } = useQuery({
  queryKey: ['geraete'],
  queryFn: () => geraetewartApi.getGeraete(),
});
```

### DON'T
- **Never call `fetch()` directly in a component.**
- **Never use `axios` in frontend components** (it is a backend-only dependency).
- **Never use `florilan/src/data/mockData.ts` as a substitute for real API data** in production components. Mock data is for development scaffolding only.
- **Never point API calls at `localhost:11434`** — that is the Ollama AI API, not the FloriLAN backend. The FloriLAN backend is at `localhost:3001` (proxied via `/api` in dev).

---

## 10. Loading & Empty States

### DO
```tsx
// Skeleton loader
<div className="skeleton" style={{ height: 20, width: '60%' }} />

// Empty state
<div className="empty-state">
  <div className="empty-state-icon">🔍</div>
  <p>Keine Einträge gefunden.</p>
</div>

// Status dots
<span className="status-dot status-dot-green status-dot-pulse" />  // live/active
<span className="status-dot status-dot-red" />                      // error/offline
<span className="status-dot status-dot-yellow" />                   // warning
<span className="status-dot status-dot-gray" />                     // inactive
```

### DON'T
- **Never show raw `undefined` or `null`** in the UI during loading.
- **Never use a spinner library** — use the `.skeleton` class for loading states.

---

## 11. TypeScript

### DO
- **Always add new shared types to `florilan/src/types/index.ts`.**
- **Always type API responses** with the generic: `api.get<MyType>('/api/...')`.
- **Always define component props as an inline `interface`** at the top of the component file.

### DON'T
- **Never use `any`** except when handling raw API responses of unknown shape.
- **Never define a type in one component** that is needed by another — put it in `types/index.ts`.

---

## 12. Module Guard

### DO
```tsx
// Always wrap module-specific pages in ModuleRoute in App.tsx
<ModuleRoute moduleId="geraetewart">
  <GeraetewartungDashboard />
</ModuleRoute>

// Always check before rendering module-specific UI in shared components
const { isEnabled } = useModuleStore();
if (!isEnabled('geraetewart')) return null;
```

### DON'T
- **Never render module-specific UI without checking `isEnabled()`.**
- **Never hardcode module availability** — always read from the store.

---

## Summary Cheat Sheet

```
Color      → var(--color-primary), var(--bg-surface), var(--text-secondary), etc.
Spacing    → var(--space-4), var(--space-6), etc.
Radius     → var(--border-radius), var(--border-radius-lg), etc.
Shadow     → var(--shadow-sm), var(--shadow), var(--shadow-lg)
Transition → var(--transition-fast), var(--transition)
Icons      → lucide-react ONLY, size prop required
Animation  → framer-motion ONLY
API calls  → florilan/src/api/client.ts ONLY
Toasts     → react-hot-toast ONLY
Classes    → .card .btn .btn-primary .badge .form-input .table .stat-card .page-container
NO         → Tailwind, new CSS files, hardcoded hex, fetch() in components, axios in frontend
```
