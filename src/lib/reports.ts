import { randomUUID } from 'node:crypto';
import { cache } from 'react';
import { TASKS } from './catalog';
import { calculateReport, type Report } from './engine';
import { query } from './db';
import type { Workload } from './schema';
export async function saveReport(lines: Workload[]) {
  const id = randomUUID();
  // Custom workload names can contain personal/company data. Replace them too.
  const publicLines = lines.map((l, i) => ({
    ...l,
    id: `workload-${i + 1}`,
    name: `${TASKS[l.task]} ${i + 1}`,
    inferred: [],
  }));
  const report = calculateReport(publicLines);
  await query('INSERT INTO reports (id,snapshot,created_at) VALUES ($1,$2,$3)', [
    id,
    JSON.stringify(report),
    new Date().toISOString(),
  ]);
  return { id, report };
}
export const getReport = cache(async (id: string): Promise<Report | null> => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
    return null;
  const rows = await query('SELECT snapshot FROM reports WHERE id=$1', [id]);
  return rows[0] ? (JSON.parse(String(rows[0].snapshot)) as Report) : null;
});
