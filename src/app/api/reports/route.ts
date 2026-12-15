import { reportInputSchema } from '@/lib/schema';
import { readJson, rateLimit, apiError, HttpError, appUrl } from '@/lib/http';
import { reserveCounter } from '@/lib/db';
import { saveReport } from '@/lib/reports';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const { lines } = reportInputSchema.parse(await readJson(request, 30000));
    await rateLimit(request, 'reports', 20);
    if (!(await reserveCounter(`reports:${new Date().toISOString().slice(0, 10)}`, 2000)))
      throw new HttpError(429, 'Report storage is at capacity today. Please try tomorrow.');
    const { id } = await saveReport(lines);
    return Response.json({ id, url: `${appUrl()}/report/${id}` }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
