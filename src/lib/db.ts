import { mkdirSync } from 'node:fs';
import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';
type Row = Record<string, unknown>;
let pool: Pool | undefined,
  sqlite: DatabaseSync | undefined,
  initializing: Promise<void> | undefined;
async function raw(sql: string, values: unknown[] = []): Promise<Row[]> {
  if (process.env.DATABASE_URL) {
    pool ??= new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 10000,
    });
    return (await pool.query(sql, values)).rows;
  }
  if (
    process.env.VERCEL ||
    (process.env.NODE_ENV === 'production' && process.env.ALLOW_LOCAL_DB !== 'true')
  )
    throw new Error('Configure DATABASE_URL for production storage.');
  if (!sqlite) {
    const { DatabaseSync } = await import('node:sqlite');
    const dir = process.env.DATA_DIR || path.join(process.cwd(), 'data');
    mkdirSync(dir, { recursive: true });
    sqlite = new DatabaseSync(path.join(dir, 'meterline.sqlite'));
    sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  }
  const ordered: unknown[] = [];
  const converted = sql.replace(/\$(\d+)/g, (_, n) => {
    ordered.push(values[Number(n) - 1]);
    return '?';
  });
  return sqlite.prepare(converted).all(...(ordered as (string | number | null)[])) as Row[];
}
async function init() {
  await raw(
    'CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, created_at TEXT NOT NULL)',
  );
  await raw('CREATE TABLE IF NOT EXISTS counters (key TEXT PRIMARY KEY, count INTEGER NOT NULL)');
  await raw(
    'CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, report_id TEXT NOT NULL REFERENCES reports(id), email TEXT NOT NULL, company TEXT NOT NULL, role TEXT NOT NULL, spend_band TEXT NOT NULL, intent TEXT NOT NULL, created_at TEXT NOT NULL, email_status TEXT NOT NULL, UNIQUE(report_id,email,intent))',
  );
}
export async function query(sql: string, values: unknown[] = []) {
  initializing ??= init().catch((e) => {
    initializing = undefined;
    throw e;
  });
  await initializing;
  return raw(sql, values);
}
// A single atomic statement, shared across workers. Reservations are never refunded.
export async function reserveCounter(key: string, limit: number) {
  if (!Number.isInteger(limit) || limit < 1) return false;
  const rows = await query(
    'INSERT INTO counters (key,count) VALUES ($1,1) ON CONFLICT (key) DO UPDATE SET count=counters.count+1 WHERE counters.count < $2 RETURNING count',
    [key, limit],
  );
  return rows.length > 0;
}
