import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { beforeAll, describe, it, expect, vi } from 'vitest';
import { query, reserveCounter } from '../src/lib/db';
import { saveReport, getReport } from '../src/lib/reports';
import { exampleLines } from '../src/lib/schema';
beforeAll(() => {
  vi.stubEnv('DATABASE_URL', '');
  vi.stubEnv('DATA_DIR', mkdtempSync(path.join(tmpdir(), 'meterline-test-')));
});
describe('durable storage and public privacy', () => {
  it('atomically limits concurrent budget reservations', async () => {
    const reservations = await Promise.all(
      Array.from({ length: 20 }, () => reserveCounter('test-budget', 5)),
    );
    expect(reservations.filter(Boolean)).toHaveLength(5);
    expect(await reserveCounter('test-budget', 5)).toBe(false);
  });
  it('stores a retrievable public snapshot with custom names removed', async () => {
    const saved = await saveReport([
      { ...exampleLines()[0], name: 'Private Corp / founder@example.com' },
    ]);
    const r = await getReport(saved.id);
    expect(r?.results[0].line.requests).toBe(80000);
    expect(JSON.stringify(r)).not.toContain('Private Corp');
    expect(JSON.stringify(r)).not.toContain('founder@example.com');
    const rows = await query('SELECT id FROM reports WHERE id=$1', [saved.id]);
    expect(rows).toHaveLength(1);
  });
  it('returns no report for malformed or nonexistent links', async () => {
    expect(await getReport('not-a-report')).toBeNull();
    expect(await getReport('7cfec6b3-c2fa-4ac2-86cc-043646cf050f')).toBeNull();
  });
});
