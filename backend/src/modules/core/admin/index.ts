import { Router } from 'express';
import { query } from '../../../db/client.ts';
import { requireAuth, requireAdmin, logAudit } from '../../../middleware/auth.ts';
import { activateModule, deactivateModule } from '../../registry.ts';
import type { ModuleDefinition } from '../../registry.ts';

const router = Router();

// All admin routes require authentication and admin role
router.use(requireAuth);
router.use(requireAdmin);

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/admin/config Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/config', async (_req, res) => {
  try {
    const result = await query('SELECT key, value FROM config ORDER BY key');
    const config: Record<string, any> = {};
    for (const row of result.rows) {
      config[row.key] = row.value;
    }
    res.json(config);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ PUT /api/admin/config Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.put('/config', async (req, res) => {
  try {
    const updates = req.body as Record<string, any>;
    for (const [key, value] of Object.entries(updates)) {
      await query(
        'INSERT INTO config (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()',
        [key, JSON.stringify(value)]
      );
    }
    await logAudit(req.user!.userId, 'config.update', 'config', undefined, null, updates, req);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/admin/modules Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/modules', async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, name, description, version, is_core, enabled, activated_at, setup_completed, setup_completed_at, setup_data, icon, color, sort_order FROM modules ORDER BY sort_order'
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ POST /api/admin/modules/:id/activate Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.post('/modules/:id/activate', async (req, res) => {
  const { id } = req.params;
  
  const result = await activateModule(id);
  
  if (result.success) {
    await logAudit(req.user!.userId, 'module.activate', 'module', id, undefined, null, req);
    res.json({ success: true, message: `Modul '${id}' aktiviert` });
  } else {
    res.status(400).json({ error: result.error });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ POST /api/admin/modules/:id/deactivate Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.post('/modules/:id/deactivate', async (req, res) => {
  const { id } = req.params;
  
  const result = await deactivateModule(id);
  
  if (result.success) {
    await logAudit(req.user!.userId, 'module.deactivate', 'module', id, undefined, null, req);
    res.json({ success: true, message: `Modul '${id}' deaktiviert` });
  } else {
    res.status(400).json({ error: result.error });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ PUT /api/admin/modules/:id/setup Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.put('/modules/:id/setup', async (req, res) => {
  try {
    const { id } = req.params;
    const { setupData } = req.body;

    const result = await query(
      `UPDATE modules
       SET setup_completed = true,
           setup_completed_at = COALESCE(setup_completed_at, NOW()),
           setup_data = COALESCE($2::jsonb, '{}'::jsonb)
       WHERE id = $1
       RETURNING id, name, description, version, is_core, enabled, activated_at, setup_completed, setup_completed_at, setup_data, icon, color, sort_order`,
      [id, JSON.stringify(setupData || {})]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Modul nicht gefunden' });
      return;
    }

    await logAudit(req.user!.userId, 'module.setup.complete', 'module', id, null, { setupData }, req);
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/admin/users Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/users', async (_req, res) => {
  try {
    const result = await query(
      `SELECT id, email, display_name, first_name, last_name, avatar_url, roles,
              is_active, is_demo, last_login, created_at,
              sync_source, sync_provider_id, sync_external_id, sync_last_seen
       FROM users ORDER BY display_name`
    );
    res.json(result.rows.map(u => ({
      id: u.id,
      email: u.email,
      displayName: u.display_name,
      firstName: u.first_name,
      lastName: u.last_name,
      avatarUrl: u.avatar_url,
      roles: u.roles,
      isActive: u.is_active,
      isDemo: u.is_demo,
      lastLogin: u.last_login,
      createdAt: u.created_at,
      syncSource: u.sync_source || 'local',
      syncProviderId: u.sync_provider_id || null,
    })));
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ PUT /api/admin/users/:id/roles Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.put('/users/:id/roles', async (req, res) => {
  try {
    const { id } = req.params;
    const { roles } = req.body;
    
    if (!Array.isArray(roles)) {
      res.status(400).json({ error: 'roles muss ein Array sein' });
      return;
    }
    
    await query('UPDATE users SET roles = $1, updated_at = NOW() WHERE id = $2', [roles, id]);
    await logAudit(req.user!.userId, 'user.roles.update', 'user', id, null, { roles }, req);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/admin/audit Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/audit', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const result = await query(
      `SELECT al.*, u.display_name as user_name, u.email as user_email
       FROM audit_log al
       LEFT JOIN users u ON u.id = al.user_id
       ORDER BY al.created_at DESC
       LIMIT $1`,
      [limit]
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/admin/software Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/software', async (_req, res) => {
  try {
    const result = await query(
      'SELECT id, software_id, software_name, enabled, config, created_at, updated_at FROM software_integrations ORDER BY software_name'
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ POST /api/admin/software Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.post('/software', async (req, res) => {
  try {
    const { software_id, software_name, config } = req.body;

    if (!software_id || !software_name) {
      res.status(400).json({ error: 'software_id und software_name erforderlich' });
      return;
    }

    const result = await query(
      `INSERT INTO software_integrations (software_id, software_name, config, enabled)
       VALUES ($1, $2, $3, true)
       ON CONFLICT (software_id) DO UPDATE SET config = $3, updated_at = NOW()
       RETURNING id, software_id, software_name, enabled, config, created_at, updated_at`,
      [software_id, software_name, JSON.stringify(config || {})]
    );

    await logAudit(req.user!.userId, 'software.create', 'software_integration', software_id, null, { software_name, config }, req);
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ PUT /api/admin/software/:id Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.put('/software/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { enabled, config } = req.body;

    const updates = [];
    const params = [];
    let paramNum = 1;

    if (enabled !== undefined) {
      updates.push(`enabled = $${paramNum++}`);
      params.push(enabled);
    }

    if (config !== undefined) {
      updates.push(`config = $${paramNum++}`);
      params.push(JSON.stringify(config));
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'Keine Updates angegeben' });
      return;
    }

    updates.push(`updated_at = NOW()`);
    params.push(id);

    const result = await query(
      `UPDATE software_integrations SET ${updates.join(', ')} WHERE software_id = $${paramNum} RETURNING id, software_id, software_name, enabled, config, created_at, updated_at`,
      params
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Software nicht gefunden' });
      return;
    }

    await logAudit(req.user!.userId, 'software.update', 'software_integration', id, null, { enabled, config }, req);
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ DELETE /api/admin/software/:id Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.delete('/software/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM software_integrations WHERE software_id = $1 RETURNING software_id',
      [id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Software nicht gefunden' });
      return;
    }

    await logAudit(req.user!.userId, 'software.delete', 'software_integration', id, { software_id: id }, null, req);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ GET /api/admin/software/:id/fields Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.get('/software/:id/fields', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query(
      'SELECT fields FROM software_config_fields WHERE software_id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      res.json({ fields: [] });
      return;
    }

    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ PUT /api/admin/software/:id/fields Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
router.put('/software/:id/fields', async (req, res) => {
  try {
    const { id } = req.params;
    const { fields } = req.body;

    if (!Array.isArray(fields)) {
      res.status(400).json({ error: 'fields muss ein Array sein' });
      return;
    }

    const result = await query(
      `INSERT INTO software_config_fields (software_id, fields)
       VALUES ($1, $2)
       ON CONFLICT (software_id) DO UPDATE SET fields = $2, updated_at = NOW()
       RETURNING software_id, fields, updated_at`,
      [id, JSON.stringify(fields)]
    );

    await logAudit(req.user!.userId, 'software.fields.update', 'software_config_fields', id, null, { fields }, req);
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// POST /api/admin/demo-seed — seeds demo data for geraetewart + verwaltung modules
router.post('/demo-seed', async (req, res) => {
  try {
    // Check demo_instance flag
    const demoCheck = await query("SELECT value FROM config WHERE key = 'demo_instance'");
    const isDemoInstance = demoCheck.rows[0]?.value === true || demoCheck.rows[0]?.value === 'true';
    if (!isDemoInstance) {
      res.status(403).json({ error: 'Demo-Seeding ist nur auf Demo-Instanzen erlaubt.' });
      return;
    }

    // Ensure module tables exist (run migrations first)
    const { runMigrations } = await import('../../../db/migrate.ts');
    await runMigrations();

    let seeded = { geraete: 0, mitglieder: 0, integrations: 0 };

    // ── Seed Gerätewartung ──────────────────────────────────────────────────
    const geraeteCheck = await query('SELECT COUNT(*) FROM gw_geraete').catch(() => null);
    if (geraeteCheck && parseInt(geraeteCheck.rows[0].count) === 0) {
      const geraete = [
        { bezeichnung: 'HLF 20/16 – Hilfeleistungslöschfahrzeug', inventar_nr: 'FZ-001', kategorie: 'Fahrzeug', hersteller: 'MAN', baujahr: 2018, status: 'aktiv', naechste_pruefung: '2025-06-01' },
        { bezeichnung: 'TLF 3000 – Tanklöschfahrzeug', inventar_nr: 'FZ-002', kategorie: 'Fahrzeug', hersteller: 'Mercedes-Benz', baujahr: 2015, status: 'aktiv', naechste_pruefung: '2025-08-15' },
        { bezeichnung: 'MTW – Mannschaftstransportwagen', inventar_nr: 'FZ-003', kategorie: 'Fahrzeug', hersteller: 'VW', baujahr: 2020, status: 'aktiv', naechste_pruefung: '2026-01-10' },
        { bezeichnung: 'Atemschutzgerät PA90 Plus', inventar_nr: 'AG-001', kategorie: 'Atemschutz', hersteller: 'Dräger', baujahr: 2019, status: 'aktiv', naechste_pruefung: '2025-03-01' },
        { bezeichnung: 'Atemschutzgerät PA90 Plus', inventar_nr: 'AG-002', kategorie: 'Atemschutz', hersteller: 'Dräger', baujahr: 2019, status: 'aktiv', naechste_pruefung: '2025-03-01' },
        { bezeichnung: 'Atemschutzgerät PA90 Plus', inventar_nr: 'AG-003', kategorie: 'Atemschutz', hersteller: 'Dräger', baujahr: 2021, status: 'aktiv', naechste_pruefung: '2026-03-01' },
        { bezeichnung: 'Wärmebildkamera FLIR K2', inventar_nr: 'WBK-001', kategorie: 'Einsatzmittel', hersteller: 'FLIR', baujahr: 2022, status: 'aktiv', naechste_pruefung: '2026-05-01' },
        { bezeichnung: 'Hydraulisches Rettungsgerät – Spreizer', inventar_nr: 'HR-001', kategorie: 'Rettungsgerät', hersteller: 'Lukas', baujahr: 2017, status: 'aktiv', naechste_pruefung: '2025-09-01' },
        { bezeichnung: 'Hydraulisches Rettungsgerät – Schere', inventar_nr: 'HR-002', kategorie: 'Rettungsgerät', hersteller: 'Lukas', baujahr: 2017, status: 'aktiv', naechste_pruefung: '2025-09-01' },
        { bezeichnung: 'Tragkraftspritze PFPN 10-1000', inventar_nr: 'TS-001', kategorie: 'Pumpe', hersteller: 'Rosenbauer', baujahr: 2016, status: 'wartung', naechste_pruefung: '2025-04-15' },
        { bezeichnung: 'Stromerzeuger 13 kVA', inventar_nr: 'SE-001', kategorie: 'Stromversorgung', hersteller: 'Honda', baujahr: 2018, status: 'aktiv', naechste_pruefung: '2025-11-01' },
        { bezeichnung: 'Lichtmast 4-fach LED', inventar_nr: 'LM-001', kategorie: 'Beleuchtung', hersteller: 'Ziegler', baujahr: 2020, status: 'aktiv', naechste_pruefung: '2026-02-01' },
      ];
      for (const g of geraete) {
        await query(
          `INSERT INTO gw_geraete (bezeichnung, inventar_nr, kategorie, hersteller, baujahr, status, naechste_pruefung)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [g.bezeichnung, g.inventar_nr, g.kategorie, g.hersteller, g.baujahr, g.status, g.naechste_pruefung]
        );
        seeded.geraete++;
      }
    }

    // ── Seed Verwaltung / Mitglieder ────────────────────────────────────────
    const mitglCheck = await query('SELECT COUNT(*) FROM vw_mitglieder').catch(() => null);
    if (mitglCheck && parseInt(mitglCheck.rows[0].count) === 0) {
      const mitglieder = [
        { vorname: 'Max', nachname: 'Mustermann', dienstgrad: 'Hauptfeuerwehrmann', funktion: 'Gruppenführer', status: 'aktiv', eintrittsdatum: '2010-03-15', email: 'max.mustermann@ff-demo.de' },
        { vorname: 'Anna', nachname: 'Schmidt', dienstgrad: 'Oberfeuerwehrfrau', funktion: 'Atemschutzträgerin', status: 'aktiv', eintrittsdatum: '2015-06-01', email: 'anna.schmidt@ff-demo.de' },
        { vorname: 'Thomas', nachname: 'Müller', dienstgrad: 'Löschmeister', funktion: 'Maschinist', status: 'aktiv', eintrittsdatum: '2008-01-20', email: 'thomas.mueller@ff-demo.de' },
        { vorname: 'Laura', nachname: 'Weber', dienstgrad: 'Feuerwehrfrau', funktion: 'Atemschutzträgerin', status: 'aktiv', eintrittsdatum: '2020-09-01', email: 'laura.weber@ff-demo.de' },
        { vorname: 'Stefan', nachname: 'Bauer', dienstgrad: 'Oberlöschmeister', funktion: 'Zugführer', status: 'aktiv', eintrittsdatum: '2005-04-10', email: 'stefan.bauer@ff-demo.de' },
        { vorname: 'Julia', nachname: 'Fischer', dienstgrad: 'Hauptfeuerwehrfrau', funktion: 'Sanitäterin', status: 'aktiv', eintrittsdatum: '2012-11-05', email: 'julia.fischer@ff-demo.de' },
        { vorname: 'Michael', nachname: 'Wagner', dienstgrad: 'Brandmeister', funktion: 'Kommandant', status: 'aktiv', eintrittsdatum: '2000-02-28', email: 'michael.wagner@ff-demo.de' },
        { vorname: 'Sabine', nachname: 'Hoffmann', dienstgrad: 'Feuerwehrfrau', funktion: 'Mitglied', status: 'aktiv', eintrittsdatum: '2022-03-01', email: 'sabine.hoffmann@ff-demo.de' },
        { vorname: 'Klaus', nachname: 'Richter', dienstgrad: 'Hauptlöschmeister', funktion: 'Gerätewart', status: 'aktiv', eintrittsdatum: '2003-07-15', email: 'klaus.richter@ff-demo.de' },
        { vorname: 'Maria', nachname: 'Klein', dienstgrad: 'Oberfeuerwehrfrau', funktion: 'Kassiererin', status: 'aktiv', eintrittsdatum: '2018-05-20', email: 'maria.klein@ff-demo.de' },
        { vorname: 'Hans', nachname: 'Wolf', dienstgrad: 'Feuerwehrmann', funktion: 'Mitglied', status: 'passiv', eintrittsdatum: '2001-08-01', email: 'hans.wolf@ff-demo.de' },
        { vorname: 'Emma', nachname: 'Schröder', dienstgrad: 'Feuerwehrfrau', funktion: 'Mitglied', status: 'aktiv', eintrittsdatum: '2023-01-15', email: 'emma.schroeder@ff-demo.de' },
      ];
      for (const m of mitglieder) {
        await query(
          `INSERT INTO vw_mitglieder (vorname, nachname, dienstgrad, funktion, status, eintrittsdatum, email)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [m.vorname, m.nachname, m.dienstgrad, m.funktion, m.status, m.eintrittsdatum, m.email]
        );
        seeded.mitglieder++;
      }
    }

    // ── Seed Software Integrations ──────────────────────────────────────────
    const intCheck = await query('SELECT COUNT(*) FROM software_integrations').catch(() => null);
    if (intCheck && parseInt(intCheck.rows[0].count) === 0) {
      const integrations = [
        { software_id: 'sybos', software_name: 'SyBOS', enabled: true, config: { apiUrl: 'https://demo.sybos.de/api', apiToken: 'demo-token-123' } },
        { software_id: 'ff-agent', software_name: 'FF-Agent', enabled: true, config: { apiUrl: 'https://api.service.ff-agent.com/v1/WebService/', webApiToken: 'demo-token', orgGuid: '682384e6-ca22-4644-96fa-e728dd699109' } },
        { software_id: 'mp-feuer', software_name: 'MP-Feuer', enabled: false, config: { url: 'https://demo.mp-feuer.de' } },
      ];
      for (const i of integrations) {
        await query(
          `INSERT INTO software_integrations (software_id, software_name, enabled, config)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (software_id) DO NOTHING`,
          [i.software_id, i.software_name, i.enabled, JSON.stringify(i.config)]
        );
        seeded.integrations++;
      }
    }

    await logAudit(req.user!.userId, 'demo.seed', 'system', undefined, null, seeded, req);
    res.json({ success: true, seeded });
  } catch (err: any) {
    console.error('[DEMO SEED] Error:', err);
    res.status(500).json({ error: 'Demo-Seeding fehlgeschlagen: ' + err.message });
  }
});

// ── GET /api/admin/users/sync/status ─────────────────────────────────────────
router.get('/users/sync/status', async (_req, res) => {
  try {
    const result = await query(
      `SELECT provider_id, status, started_at, finished_at,
              users_added, users_updated, users_deactivated, error_message
       FROM directory_sync_log
       WHERE id IN (
         SELECT DISTINCT ON (provider_id) id
         FROM directory_sync_log
         ORDER BY provider_id, started_at DESC
       )
       ORDER BY started_at DESC`
    );
    res.json(result.rows);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

// ── POST /api/admin/users/sync/:providerId ────────────────────────────────────
// Supported providers: 'microsoft', 'google'
// For Microsoft: uses Microsoft Graph API GET /v1.0/users
//   Requires: clientId, tenantId, clientSecret in SSO config
//   App permission: User.Read.All (application permission, not delegated)
// For Google: uses Admin SDK Directory API GET /admin/directory/v1/users
//   Requires: serviceAccountKey (JSON) + domain in SSO config
//   Service account needs domain-wide delegation with scope:
//   https://www.googleapis.com/auth/admin.directory.user.readonly
router.post('/users/sync/:providerId', async (req, res) => {
  const { providerId } = req.params;

  if (!['microsoft', 'google'].includes(providerId)) {
    res.status(400).json({ error: `Provider '${providerId}' unterstützt keine Verzeichnis-Synchronisation` });
    return;
  }

  // Load SSO config for this provider from the config table
  const cfgRow = await query("SELECT value FROM config WHERE key = $1", [`sso_config_${providerId}`]).catch(() => null);
  const ssoConfig: Record<string, any> = cfgRow?.rows[0]?.value || {};

  // Create sync log entry
  const logResult = await query(
    `INSERT INTO directory_sync_log (provider_id, status) VALUES ($1, 'running') RETURNING id`,
    [providerId]
  );
  const logId: string = logResult.rows[0].id;

  // Run sync asynchronously — respond immediately with logId
  res.json({ logId, status: 'running' });

  // ── Async sync execution ──────────────────────────────────────────────────
  (async () => {
    let added = 0, updated = 0, deactivated = 0;
    try {
      let directoryUsers: Array<{ externalId: string; email: string; displayName: string; firstName?: string; lastName?: string; avatarUrl?: string }> = [];

      if (providerId === 'microsoft') {
        // Step 1: Acquire access token via client_credentials grant
        const { clientId, tenantId, clientSecret } = ssoConfig;
        if (!clientId || !tenantId || !clientSecret) throw new Error('Microsoft SSO nicht vollständig konfiguriert (clientId, tenantId, clientSecret erforderlich)');

        const tokenRes = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            grant_type: 'client_credentials',
            client_id: clientId,
            client_secret: clientSecret,
            scope: 'https://graph.microsoft.com/.default',
          }),
        });
        if (!tokenRes.ok) throw new Error(`Microsoft Token-Fehler: ${tokenRes.status}`);
        const { access_token } = await tokenRes.json() as { access_token: string };

        // Step 2: Paginate through all users via Microsoft Graph
        let nextLink: string | null = 'https://graph.microsoft.com/v1.0/users?$select=id,mail,displayName,givenName,surname,userPrincipalName&$top=999';
        while (nextLink) {
          const usersRes = await fetch(nextLink, { headers: { Authorization: `Bearer ${access_token}` } });
          if (!usersRes.ok) throw new Error(`Microsoft Graph Fehler: ${usersRes.status}`);
          const page = await usersRes.json() as { value: any[]; '@odata.nextLink'?: string };
          for (const u of page.value) {
            const email = u.mail || u.userPrincipalName;
            if (!email) continue;
            directoryUsers.push({
              externalId: u.id,
              email: email.toLowerCase(),
              displayName: u.displayName || email,
              firstName: u.givenName || undefined,
              lastName: u.surname || undefined,
            });
          }
          nextLink = page['@odata.nextLink'] || null;
        }

      } else if (providerId === 'google') {
        // Google Admin SDK Directory API via service account + domain-wide delegation
        const { serviceAccountKey, domain, adminEmail } = ssoConfig;
        if (!serviceAccountKey || !domain) throw new Error('Google SSO nicht vollständig konfiguriert (serviceAccountKey, domain erforderlich)');

        let keyObj: any;
        try { keyObj = typeof serviceAccountKey === 'string' ? JSON.parse(serviceAccountKey) : serviceAccountKey; }
        catch { throw new Error('serviceAccountKey ist kein gültiges JSON'); }

        // Build JWT for Google service account
        const now = Math.floor(Date.now() / 1000);
        const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
        const payload = Buffer.from(JSON.stringify({
          iss: keyObj.client_email,
          sub: adminEmail || keyObj.client_email,
          scope: 'https://www.googleapis.com/auth/admin.directory.user.readonly',
          aud: 'https://oauth2.googleapis.com/token',
          iat: now,
          exp: now + 3600,
        })).toString('base64url');

        // Sign with RSA-SHA256 using Node.js crypto
        const { createSign } = await import('crypto');
        const sign = createSign('RSA-SHA256');
        sign.update(`${header}.${payload}`);
        const signature = sign.sign(keyObj.private_key, 'base64url');
        const jwt = `${header}.${payload}.${signature}`;

        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
        });
        if (!tokenRes.ok) throw new Error(`Google Token-Fehler: ${tokenRes.status}`);
        const { access_token } = await tokenRes.json() as { access_token: string };

        // Paginate through all users in the domain
        let pageToken: string | null = null;
        do {
          const url = new URL('https://admin.googleapis.com/admin/directory/v1/users');
          url.searchParams.set('domain', domain);
          url.searchParams.set('maxResults', '500');
          url.searchParams.set('projection', 'basic');
          if (pageToken) url.searchParams.set('pageToken', pageToken);

          const usersRes = await fetch(url.toString(), { headers: { Authorization: `Bearer ${access_token}` } });
          if (!usersRes.ok) throw new Error(`Google Directory Fehler: ${usersRes.status}`);
          const page = await usersRes.json() as { users?: any[]; nextPageToken?: string };
          for (const u of page.users || []) {
            const email = u.primaryEmail;
            if (!email) continue;
            directoryUsers.push({
              externalId: u.id,
              email: email.toLowerCase(),
              displayName: u.name?.fullName || email,
              firstName: u.name?.givenName || undefined,
              lastName: u.name?.familyName || undefined,
              avatarUrl: u.thumbnailPhotoUrl || undefined,
            });
          }
          pageToken = page.nextPageToken || null;
        } while (pageToken);
      }

      // ── Upsert users into the local database ──────────────────────────────
      const now = new Date().toISOString();
      for (const du of directoryUsers) {
        const existing = await query('SELECT id, display_name, first_name, last_name, avatar_url FROM users WHERE email = $1', [du.email]);
        if (existing.rows.length > 0) {
          await query(
            `UPDATE users SET
               display_name = $1, first_name = $2, last_name = $3, avatar_url = COALESCE($4, avatar_url),
               sync_source = $5, sync_provider_id = $6, sync_external_id = $7, sync_last_seen = NOW(),
               is_active = true, updated_at = NOW()
             WHERE email = $8`,
            [du.displayName, du.firstName || null, du.lastName || null, du.avatarUrl || null,
             providerId, providerId, du.externalId, du.email]
          );
          updated++;
        } else {
          await query(
            `INSERT INTO users (email, display_name, first_name, last_name, avatar_url, roles, is_active,
                                sync_source, sync_provider_id, sync_external_id, sync_last_seen)
             VALUES ($1, $2, $3, $4, $5, ARRAY['mitglied'], true, $6, $7, $8, NOW())`,
            [du.email, du.displayName, du.firstName || null, du.lastName || null, du.avatarUrl || null,
             providerId, providerId, du.externalId]
          );
          added++;
        }
      }

      // Deactivate users from this provider that were NOT seen in this sync
      const deactivateResult = await query(
        `UPDATE users SET is_active = false, updated_at = NOW()
         WHERE sync_provider_id = $1 AND sync_last_seen < $2 AND is_active = true
         RETURNING id`,
        [providerId, now]
      );
      deactivated = deactivateResult.rows.length;

      await query(
        `UPDATE directory_sync_log SET status = 'success', finished_at = NOW(),
         users_added = $1, users_updated = $2, users_deactivated = $3 WHERE id = $4`,
        [added, updated, deactivated, logId]
      );
    } catch (err: any) {
      await query(
        `UPDATE directory_sync_log SET status = 'error', finished_at = NOW(), error_message = $1 WHERE id = $2`,
        [err.message || 'Unbekannter Fehler', logId]
      );
    }
  })();
});

// ── GET /api/admin/users/sync/:logId/result ───────────────────────────────────
router.get('/users/sync/:logId/result', async (req, res) => {
  try {
    const { logId } = req.params;
    const result = await query(
      'SELECT * FROM directory_sync_log WHERE id = $1',
      [logId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Sync-Log nicht gefunden' });
      return;
    }
    res.json(result.rows[0]);
  } catch {
    res.status(500).json({ error: 'Interner Fehler' });
  }
});

export const adminModule: ModuleDefinition = {
  id: 'admin',
  name: 'Administration',
  isCore: true,
  router,
};
