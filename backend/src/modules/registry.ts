import type { Router } from 'express';
import { query } from '../db/client.ts';
import { runModuleMigrations } from '../db/migrate.ts';

export interface ModuleDefinition {
  id: string;
  name: string;
  isCore: boolean;
  router: Router;
  onActivate?: () => Promise<void>;
  onDeactivate?: () => Promise<void>;
}

// Global registry of all registered plugins
const registeredModules = new Map<string, ModuleDefinition>();

export function registerModule(mod: ModuleDefinition): void {
  registeredModules.set(mod.id, mod);
}

export function getRegisteredModule(id: string): ModuleDefinition | undefined {
  return registeredModules.get(id);
}

export function getAllRegisteredModules(): ModuleDefinition[] {
  return Array.from(registeredModules.values());
}

export async function getEnabledModuleIds(): Promise<string[]> {
  const result = await query<{ id: string }>(
    'SELECT id FROM modules WHERE enabled = true ORDER BY sort_order'
  );
  return result.rows.map(r => r.id);
}

export async function activateModule(moduleId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Get module definition if registered (may not have backend implementation)
    const mod = registeredModules.get(moduleId);
    
    // Run module-specific migrations if available
    if (mod) {
      await runModuleMigrations(moduleId);
    }
    
    // Call module's onActivate hook if defined
    if (mod?.onActivate) await mod.onActivate();
    
    // Mark as enabled in DB (works even for modules without backend impl)
    await query(
      'UPDATE modules SET enabled = true, activated_at = NOW() WHERE id = $1',
      [moduleId]
    );
    
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function deactivateModule(moduleId: string): Promise<{ success: boolean; error?: string }> {
  const mod = registeredModules.get(moduleId);
  if (!mod) return { success: false, error: `Module '${moduleId}' not found` };
  if (mod.isCore) return { success: false, error: 'Core modules cannot be deactivated' };
  
  try {
    if (mod.onDeactivate) await mod.onDeactivate();
    await query('UPDATE modules SET enabled = false WHERE id = $1', [moduleId]);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
