import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { mkdir } from 'fs/promises';
import { config } from './config.ts';
import { testConnection } from './db/client.ts';
import { runMigrations } from './db/migrate.ts';
import { registerModule } from './modules/registry.ts';

// ── Core Modules ──────────────────────────────────────────────────────────────
import { authModule } from './modules/auth/index.ts';
import { adminModule } from './modules/admin/index.ts';
import { backupModule } from './modules/backup/index.ts';

// ── Optional Modules ──────────────────────────────────────────────────────────
import { geraetewartModule } from './modules/geraetewart/index.ts';
import { verwaltungModule } from './modules/verwaltung/index.ts';

const app = express();

// ── Security & CORS ───────────────────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: [config.frontendUrl, 'http://localhost:5173', 'http://localhost:4173'],
  credentials: true,
}));

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 500,
  message: { error: 'Zu viele Anfragen. Bitte warten.' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // Stricter for auth
  message: { error: 'Zu viele Login-Versuche. Bitte warten.' },
});
app.use('/api/auth/login', authLimiter);

// ── Body Parsers ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', async (_req, res) => {
  const dbOk = await testConnection();
  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? 'ok' : 'degraded',
    db: dbOk ? 'connected' : 'disconnected',
    version: '1.0.0',
    platform: 'FloriLAN',
    timestamp: new Date().toISOString(),
  });
});

// ── API Info ──────────────────────────────────────────────────────────────────
app.get('/api', (_req, res) => {
  res.json({
    name: 'FloriLAN API',
    version: '1.0.0',
    description: 'Modulare Digitalplattform für Feuerwehren',
  });
});

// ── Module Registration ───────────────────────────────────────────────────────
// Register ALL modules (they may or may not be active)
[authModule, adminModule, backupModule, geraetewartModule, verwaltungModule].forEach(registerModule);

// Mount core module routes (always active)
app.use('/api/auth', authModule.router);
app.use('/api/admin', adminModule.router);
app.use('/api/backup', backupModule.router);

// Mount optional module routes only if they have a router implementation
if (geraetewartModule.router) {
  app.use('/api/modules/geraetewart', geraetewartModule.router);
}
if (verwaltungModule.router) {
  app.use('/api/modules/verwaltung', verwaltungModule.router);
}

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Nicht gefunden' });
});

// ── Error Handler ─────────────────────────────────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[SERVER] Error:', err);
  res.status(500).json({ error: 'Interner Serverfehler' });
});

// ── Startup ───────────────────────────────────────────────────────────────────
async function start(): Promise<void> {
  console.log('');
  console.log('🔥 FloriLAN – Feuerwehrverwaltung');
  console.log('─────────────────────────────────────────────────');

  // Ensure directories exist
  await mkdir(config.uploadDir, { recursive: true });
  await mkdir(config.backupDir, { recursive: true });

  // Wait for DB
  let dbReady = false;
  for (let i = 0; i < 30; i++) {
    dbReady = await testConnection();
    if (dbReady) break;
    console.log(`[DB] Warte auf Verbindung... (${i + 1}/30)`);
    await new Promise(r => setTimeout(r, 2000));
  }

  if (!dbReady) {
    console.error('[DB] ✖ Datenbankverbindung fehlgeschlagen');
    process.exit(1);
  }
  console.log('[DB] ✔ Datenbankverbindung hergestellt');

  // Run migrations
  await runMigrations();
  console.log('[MIGRATE] ✔ Migrations abgeschlossen');

  // Start server
  app.listen(config.port, () => {
    console.log(`[SERVER] ✔ API läuft auf http://localhost:${config.port}`);
    console.log(`[SERVER] Health: http://localhost:${config.port}/health`);
    console.log('─────────────────────────────────────────────────');
    console.log('');
  });
}

start().catch(err => {
  console.error('✖ Startup failed:', err);
  process.exit(1);
});
