# FloriLAN Structure

## Prinzip

FloriLAN bleibt klein genug, dass man die Projektkarte sofort versteht:

- genau ein Backend für die API
- genau ein Frontend für die Oberfläche
- genau ein SQL-Layer für Daten und Migrationen
- genau ein Doku-Layer für Vision, Aufbau und Plugins

## Aktuelle Ordner

- `backend/` - Express API, Auth, Admin, Module, Backups
- `feuerwehr-digital/` - React/Vite Frontend
- `db/` - Core- und Modul-Migrationen
- `docs/` - Produkt, Architektur, Plugin-SDK

## Warum so

Das ist bewusst einfacher als eine aufgeblähte Monorepo-Struktur mit vielen verschachtelten App- und Package-Ebenen. Für dieses Projekt ist der schnellste mentale Zugriff wichtiger als ein kompliziertes Tooling-Setup.

## Benennungsregeln

- Produktname: `FloriLAN`
- Slogan: `Feuerwehrverwaltung`
- Frontend: `feuerwehr-digital/` als bestehender technischer Ordnername, inhaltlich aber das FloriLAN-Webfrontend
- Backend: `backend/`
- SQL-Migrationen: `db/`

## Start

```bash
docker compose up --build
```

Wenn du getrennt arbeiten willst:

```bash
cd backend && npm run dev
```

```bash
cd feuerwehr-digital && npm run dev
```