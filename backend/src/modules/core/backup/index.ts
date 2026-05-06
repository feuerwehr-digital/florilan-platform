import { Router } from 'express';
import { mkdir, writeFile } from 'fs/promises';
import { createWriteStream, existsSync } from 'fs';
import path from 'path';
import archiver from 'archiver';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../../../config.ts';
import { pool, query } from '../../../db/client.ts';
import { requireAuth, requireAdmin } from '../../../middleware/auth.ts';
import type { ModuleDefinition } from '../../registry.ts';

const router = Router();
router.use(requireAuth);

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/backup Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/', async (_req, res) => {
  try {
    const result = await query(
      `SELECT b.*, u.display_name as triggered_by_name
       FROM backups b
       LEFT JOIN users u ON u.id = b.triggered_by
       ORDER BY b.created_at DESC
       LIMIT 20`
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ POST /api/backup/trigger Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.post('/trigger', requireAdmin, async (req, res) => {
  const backupId = uuidv4();
  
  try {
    await query(
      'INSERT INTO backups (id, type, triggered_by, status) VALUES ($1, $2, $3, $4)',
      [backupId, 'manual', req.user!.userId, 'running']
    );

    // Run backup async, respond immediately with backup ID
    res.json({ success: true, backupId, message: 'Backup gestartet' });

    // Async backup (fire and forget)
    createBackup(backupId, req.user!.userId).catch(console.error);
  } catch (err) {
    console.error('[BACKUP] Error starting backup:', err);
    res.status(500).json({ error: 'Backup konnte nicht gestartet werden' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/backup/:id/download Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/:id/download', async (req, res) => {
  try {
    const result = await query('SELECT * FROM backups WHERE id = $1', [req.params.id]);
    const backup = result.rows[0];
    
    if (!backup || backup.status !== 'success') {
      res.status(404).json({ error: 'Backup nicht gefunden oder noch nicht fertig' });
      return;
    }

    res.download(backup.local_path);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/backup/:id/status Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/:id/status', async (req, res) => {
  try {
    const result = await query('SELECT * FROM backups WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) {
      res.status(404).json({ error: 'Backup nicht gefunden' });
      return;
    }
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Backup Logic Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
async function createBackup(backupId: string, userId: string): Promise<void> {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `florilan-backup-${timestamp}.zip`;
  
  try {
    await mkdir(config.backupDir, { recursive: true });
    const outputPath = path.join(config.backupDir, filename);

    // Dump all tables to JSON
    const tables = await pool.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename != '_migrations'`
    );

    const backupData: Record<string, any> = {
      _meta: {
        version: '1.0',
        createdAt: new Date().toISOString(),
        platform: 'FloriLAN',
      }
    };

    for (const { tablename } of tables.rows) {
      try {
        const result = await pool.query(`SELECT * FROM "${tablename}"`);
        backupData[tablename] = result.rows;
      } catch (err) {
        console.warn(`[BACKUP] Could not dump table ${tablename}:`, err);
      }
    }

    // Create ZIP archive
    const output = createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    await new Promise<void>((resolve, reject) => {
      archive.on('error', reject);
      output.on('close', resolve);
      archive.pipe(output);
      archive.append(JSON.stringify(backupData, null, 2), { name: 'florilan-data.json' });
      archive.finalize();
    });

    const stats = await import('fs').then(fs => fs.promises.stat(outputPath));

    await query(
      `UPDATE backups SET status = 'success', filename = $1, local_path = $2, size_bytes = $3, completed_at = NOW()
       WHERE id = $4`,
      [filename, outputPath, stats.size, backupId]
    );

    console.log(`[BACKUP] Ã¢Å“â€¦ ${filename} (${Math.round(stats.size / 1024)} KB)`);

    // Try SharePoint upload
    await trySharePointUpload(backupId, outputPath, filename);

  } catch (err: any) {
    console.error('[BACKUP] Ã¢ÂÅ’ Error:', err);
    await query(
      `UPDATE backups SET status = 'error', error_message = $1, completed_at = NOW() WHERE id = $2`,
      [err.message, backupId]
    );
  }
}

async function trySharePointUpload(backupId: string, filepath: string, filename: string): Promise<void> {
  try {
    const configResult = await query("SELECT value FROM config WHERE key = 'integrations'");
    const integrations = configResult.rows[0]?.value;
    
    if (!integrations?.sharepoint?.enabled) return;

    const { tenantId, clientId, clientSecret, siteName, backupPath } = integrations.sharepoint;
    if (!tenantId || !clientId || !clientSecret || !siteName) return;

    // Get Microsoft Graph token
    const tokenResponse = await fetch(
      `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
          scope: 'https://graph.microsoft.com/.default',
        }),
      }
    );

    if (!tokenResponse.ok) {
      throw new Error(`SharePoint token error: ${tokenResponse.status}`);
    }

    const { access_token } = await tokenResponse.json() as any;

    // Get site ID
    const siteResponse = await fetch(
      `https://graph.microsoft.com/v1.0/sites?search=${siteName}`,
      { headers: { Authorization: `Bearer ${access_token}` } }
    );
    const siteData = await siteResponse.json() as any;
    const siteId = siteData.value?.[0]?.id;
    if (!siteId) throw new Error('SharePoint-Site nicht gefunden');

    // Upload file
    const fileBuffer = await import('fs').then(fs => fs.promises.readFile(filepath));
    const uploadPath = backupPath || '/FloriLAN/Backup/';
    
    const uploadResponse = await fetch(
      `https://graph.microsoft.com/v1.0/sites/${siteId}/drive/root:${uploadPath}${filename}:/content`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${access_token}`,
          'Content-Type': 'application/zip',
        },
        body: fileBuffer,
      }
    );

    if (!uploadResponse.ok) {
      throw new Error(`SharePoint upload error: ${uploadResponse.status}`);
    }

    const uploadData = await uploadResponse.json() as any;
    const sharepointUrl = uploadData.webUrl;

    await query(
      'UPDATE backups SET sharepoint_url = $1 WHERE id = $2',
      [sharepointUrl, backupId]
    );

    console.log(`[BACKUP] Ã¢ËœÂÃ¯Â¸Â SharePoint upload success: ${sharepointUrl}`);
  } catch (err: any) {
    console.warn('[BACKUP] SharePoint upload failed:', err.message);
    // Don't fail the whole backup if SharePoint fails
  }
}

export const backupModule: ModuleDefinition = {
  id: 'backup',
  name: 'Datensicherung',
  isCore: true,
  router,
};
