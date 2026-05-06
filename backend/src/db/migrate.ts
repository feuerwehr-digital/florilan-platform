import { readdir, readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './client.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function ensureMigrationsTable(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT UNIQUE NOT NULL,
      executed_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}

async function getExecutedMigrations(): Promise<Set<string>> {
  const result = await pool.query('SELECT filename FROM _migrations ORDER BY id');
  return new Set(result.rows.map((r: { filename: string }) => r.filename));
}

async function runMigrationFile(filepath: string, filename: string): Promise<void> {
  const sql = await readFile(filepath, 'utf-8');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('INSERT INTO _migrations (filename) VALUES ($1)', [filename]);
    await client.query('COMMIT');
    console.log(`[MIGRATE] Ã¢Å“â€¦ ${filename}`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(`[MIGRATE] Ã¢ÂÅ’ ${filename}:`, err);
    throw err;
  } finally {
    client.release();
  }
}

export async function runMigrations(migrationDir?: string): Promise<void> {
  await ensureMigrationsTable();
  const executed = await getExecutedMigrations();

  const dir = migrationDir || path.join(__dirname, '../../db/core');
  
  let files: string[];
  try {
    files = (await readdir(dir)).filter(f => f.endsWith('.sql')).sort();
  } catch {
    console.log(`[MIGRATE] No migrations directory: ${dir}`);
    return;
  }

  for (const filename of files) {
    if (!executed.has(filename)) {
      await runMigrationFile(path.join(dir, filename), filename);
    }
  }
}

export async function runModuleMigrations(moduleId: string): Promise<void> {
  const dir = path.join(__dirname, '../../db/modules', moduleId);
  await runMigrations(dir);
  console.log(`[MIGRATE] Module '${moduleId}' migrations complete`);
}
