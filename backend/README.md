# Backend

Das Backend ist eine Express-API für FloriLAN. Es kapselt Authentifizierung, Admin-Funktionen, Backups und optionale Module.

## Start

```bash
npm install
npm run dev
```

## Build und Migration

```bash
npm run build
npm run migrate
```

## Wichtige Umgebung

- `PORT`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`
- `FRONTEND_URL`
- `UPLOAD_DIR`, `BACKUP_DIR`
- `AZURE_*` und `FFAGENT_*` für optionale Integrationen

## Struktur

- `src/server.ts`: App-Setup, Security-Middleware, Routen und Startlogik
- `src/config.ts`: Env-Parsing und Default-Werte
- `src/db/`: PostgreSQL-Client und Migration Runner
- `src/modules/core/`: feste Module wie Auth, Admin und Backup
- `src/modules/optional/`: aktivierbare Module wie Gerätewartung und Verwaltung
- `src/plugins/`: Integrationspunkte für externe Dienste

## Module hinzufügen

1. Neues Modul unter `src/modules/...` anlegen.
2. Router und Moduldefinition exportieren.
3. Falls Datenbanktabellen nötig sind, Migrationen unter `db/modules/<modul>/` ergänzen.
4. Modul in `src/server.ts` registrieren.
5. Falls das Frontend es anzeigen soll, die Modulmetadaten im Frontend ergänzen.