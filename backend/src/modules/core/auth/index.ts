import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../../../config.ts';
import { query } from '../../../db/client.ts';
import { runMigrations } from '../../../db/migrate.ts';
import { requireAuth } from '../../../middleware/auth.ts';
import { getSoftwareName } from '../../../config/softwareHelpers.ts';
import type { ModuleDefinition } from '../../registry.ts';

const router = Router();

// Helper: sign tokens
function signAccessToken(userId: string, email: string, roles: string[]): string {
  return jwt.sign({ userId, email, roles }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as any,
  });
}

async function createRefreshToken(userId: string): Promise<string> {
  const token = uuidv4();
  const hash = await bcrypt.hash(token, 10);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await query(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [userId, hash, expiresAt]
  );
  return token;
}

async function ensureCoreMigrations(): Promise<void> {
  await runMigrations();
}

function getFFAgentLogoUrl(orgGuid: string): string {
  return `https://www.ff-agent.com/app/assets/orglogo?orgGuid=${encodeURIComponent(orgGuid)}&width=200&height=200`;
}

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'E-Mail und Passwort erforderlich' });
      return;
    }

    const result = await query(
      'SELECT * FROM users WHERE email = $1 AND is_active = true',
      [email.toLowerCase().trim()]
    );
    const user = result.rows[0];

    if (!user || !user.password_hash) {
      res.status(401).json({ error: 'E-Mail oder Passwort falsch' });
      return;
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      res.status(401).json({ error: 'E-Mail oder Passwort falsch' });
      return;
    }

    await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    const accessToken = signAccessToken(user.id, user.email, user.roles);
    const refreshToken = await createRefreshToken(user.id);

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        roles: user.roles,
        avatarUrl: user.avatar_url,
        isDemo: user.is_demo,
      },
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err);
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// GET /api/auth/demo-status  — public, no auth required
router.get('/demo-status', async (_req, res) => {
  try {
    await ensureCoreMigrations();
    const result = await query("SELECT value FROM config WHERE key = 'demo_instance'");
    const isDemoInstance = result.rows[0]?.value === true || result.rows[0]?.value === 'true';
    res.json({ isDemoInstance });
  } catch {
    res.json({ isDemoInstance: false });
  }
});

// POST /api/auth/demo-login
router.post('/demo-login', async (req, res) => {
  try {
    await ensureCoreMigrations();

    // Only allow demo login on demo instances
    const demoCheck = await query("SELECT value FROM config WHERE key = 'demo_instance'");
    const isDemoInstance = demoCheck.rows[0]?.value === true || demoCheck.rows[0]?.value === 'true';
    if (!isDemoInstance) {
      res.status(403).json({ error: 'Demo-Anmeldung ist auf dieser Instanz nicht aktiviert.' });
      return;
    }

    // Check if demo user exists, if not create one
    let demoUser = await query(
      'SELECT * FROM users WHERE email = $1 AND is_demo = true',
      ['demo@florilan.local']
    );

    if (!demoUser.rows[0]) {
      // Create demo user with admin + all module roles for full demo experience
      const demoHash = await bcrypt.hash('demo', 12);
      const demoRoles = ['admin', 'mitglied', 'verwaltung', 'geraetewart', 'redakteur', 'kleiderwart', 'atemschutz'];
      
      demoUser = await query(
        `INSERT INTO users (email, display_name, first_name, last_name, password_hash, roles, is_demo, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, true, true)
         ON CONFLICT (email) DO UPDATE SET is_demo = true, is_active = true
         RETURNING id, email, display_name, roles`,
        ['demo@florilan.local', 'Demo User', 'Demo', 'User', demoHash, demoRoles]
      );
    }

    const user = demoUser.rows[0];
    await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    const accessToken = signAccessToken(user.id, user.email, user.roles);
    const refreshToken = await createRefreshToken(user.id);

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        roles: user.roles,
        isDemo: true,
      },
    });
  } catch (err) {
    console.error('[AUTH] Demo login error:', err);
    res.status(500).json({ error: 'Demo-Anmeldung fehlgeschlagen' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh-Token erforderlich' });
      return;
    }

    // Find valid tokens for this UUID
    const tokenResult = await query(
      `SELECT rt.*, u.email, u.roles, u.display_name 
       FROM refresh_tokens rt 
       JOIN users u ON u.id = rt.user_id
       WHERE rt.expires_at > NOW()`
    );

    let found = null;
    for (const row of tokenResult.rows) {
      const match = await bcrypt.compare(refreshToken, row.token_hash);
      if (match) { found = row; break; }
    }

    if (!found) {
      res.status(401).json({ error: 'Refresh-Token ungültig' });
      return;
    }

    // Rotate token
    await query('DELETE FROM refresh_tokens WHERE id = $1', [found.id]);
    const newRefreshToken = await createRefreshToken(found.user_id);
    const accessToken = signAccessToken(found.user_id, found.email, found.roles);

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    const result = await query(
      'SELECT id, email, display_name, first_name, last_name, avatar_url, roles, is_demo, last_login FROM users WHERE id = $1',
      [req.user!.userId]
    );
    if (!result.rows[0]) {
      res.status(404).json({ error: 'Benutzer nicht gefunden' });
      return;
    }
    const u = result.rows[0];
    res.json({
      id: u.id,
      email: u.email,
      displayName: u.display_name,
      firstName: u.first_name,
      lastName: u.last_name,
      avatarUrl: u.avatar_url,
      roles: u.roles,
      isDemo: u.is_demo,
      lastLogin: u.last_login,
    });
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// POST /api/auth/logout
router.post('/logout', requireAuth, async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      // Invalidate this specific refresh token
      const tokenResult = await query(
        'SELECT * FROM refresh_tokens WHERE user_id = $1',
        [req.user!.userId]
      );
      for (const row of tokenResult.rows) {
        const match = await bcrypt.compare(refreshToken, row.token_hash);
        if (match) {
          await query('DELETE FROM refresh_tokens WHERE id = $1', [row.id]);
          break;
        }
      }
    }
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// POST /api/auth/setup/init
// Only works when setup_complete = false
router.post('/setup/init', async (req, res) => {
  try {
    await ensureCoreMigrations();

    const setupResult = await query("SELECT value FROM config WHERE key = 'setup_complete'");
    const setupComplete = setupResult.rows[0]?.value === true || setupResult.rows[0]?.value === 'true';
    
    if (setupComplete) {
      res.status(403).json({ error: 'Setup bereits abgeschlossen' });
      return;
    }

    const { email, password, displayName, firstName, lastName, organizationName, organizationShort, primaryColor, logoUrl, softwareSystems, ffAgentOrgGuid, demoInstance } = req.body;

    if (!email || !password || !displayName) {
      res.status(400).json({ error: 'E-Mail, Passwort und Name erforderlich' });
      return;
    }

    const hash = await bcrypt.hash(password, 12);

    // Create admin user
    const userResult = await query(
      `INSERT INTO users (email, display_name, first_name, last_name, password_hash, roles)
       VALUES ($1, $2, $3, $4, $5, ARRAY['admin','mitglied'])
       RETURNING id, email, display_name, roles`,
      [email.toLowerCase().trim(), displayName, firstName || null, lastName || null, hash]
    );
    const user = userResult.rows[0];

    const normalizedGuid = typeof ffAgentOrgGuid === 'string' ? ffAgentOrgGuid.trim() : '';
    const resolvedLogoUrl = (typeof logoUrl === 'string' && logoUrl.trim())
      ? logoUrl.trim()
      : (normalizedGuid ? getFFAgentLogoUrl(normalizedGuid) : '');

    // Save organization config
    const configUpdates = [
      ['organization_name', organizationName || 'Meine Feuerwehr'],
      ['organization_short', organizationShort || 'FF'],
      ['primary_color', primaryColor || '#CC0000'],
      ['logo_url', resolvedLogoUrl],
      ['ffagent_org_guid', normalizedGuid],
      ['software_systems', Array.isArray(softwareSystems) ? softwareSystems : []],
      ['demo_instance', demoInstance === true],
      ['setup_complete', true],
    ];

    for (const [key, value] of configUpdates) {
      await query(
        'UPDATE config SET value = $1, updated_at = NOW() WHERE key = $2',
        [JSON.stringify(value), key]
      );
    }

    // Create software integrations for selected systems
    if (Array.isArray(softwareSystems) && softwareSystems.length > 0) {
      for (const softwareId of softwareSystems) {
        if (softwareId && softwareId !== 'no-software') {
          const softwareName = getSoftwareName(softwareId);
          try {
            await query(
              `INSERT INTO software_integrations (software_id, software_name, enabled, config)
               VALUES ($1, $2, true, $3)
               ON CONFLICT (software_id) DO UPDATE SET enabled = true
              `,
              [softwareId, softwareName, JSON.stringify({})]
            );
          } catch (err) {
            console.error(`[SETUP] Failed to create software integration for ${softwareId}:`, err);
          }
        }
      }
    }

    const accessToken = signAccessToken(user.id, user.email, user.roles);
    const refreshToken = await createRefreshToken(user.id);

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        roles: user.roles,
      },
    });
  } catch (err: any) {
    if (err.code === '23505') {
      res.status(409).json({ error: 'E-Mail-Adresse bereits registriert' });
    } else {
      console.error('[SETUP] Error:', err);
      res.status(500).json({ error: 'Fehler beim Setup' });
    }
  }
});

// GET /api/auth/setup/status
router.get('/setup/status', async (_req, res) => {
  try {
    await ensureCoreMigrations();

    const result = await query("SELECT value FROM config WHERE key = 'setup_complete'");
    const setupComplete = result.rows[0]?.value === true;
    res.json({ setupComplete });
  } catch {
    res.json({ setupComplete: false });
  }
});

export const authModule: ModuleDefinition = {
  id: 'auth',
  name: 'Authentifizierung',
  isCore: true,
  router,
};

