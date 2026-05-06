# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  # FloriLAN Frontend

  Das ist die React/Vite-App von FloriLAN. Sie rendert die öffentliche Website, den Login, den Setup-Assistenten und die internen Dashboards.

  ## Start

  ```bash
  npm install
  npm run dev
  ```

  Standardmäßig läuft die App auf `http://localhost:5173` und spricht per `VITE_API_URL` mit dem Backend.

  ## Struktur

  - `src/App.tsx`: Routing, Session-Bootstrap, Setup-Wizard
  - `src/api/client.ts`: zentraler API-Client mit Token-Refresh
  - `src/store/`: Zustand-Stores für Auth, Konfiguration und Module
  - `src/pages/`: einzelne Bereiche wie Landing Page, Setup, Admin, Verwaltung
  - `src/components/`: wiederverwendbare UI-Bausteine

  ## Wichtige Konventionen

  - Auth-Tokens liegen unter `florilan_access_token` und `florilan_refresh_token` im `localStorage`.
  - Der sichtbare Produktname ist `FloriLAN`, der Slogan ist `Feuerwehrverwaltung`.
  - Alle optionalen Module werden über die Backend-Modulregistry geladen und in der Sidebar eingeblendet.

  ## Build

  ```bash
  npm run build
  npm run lint
  ```
export default defineConfig([
