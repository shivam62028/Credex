import { intakeInputSchema } from '@/lib/schema';
import { readJson, rateLimit, apiError, HttpError } from '@/lib/http';
import { reserveCounter } from '@/lib/db';
import { dailyCallLimit, extractWorkloads } from '@/lib/intake';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const { description } = intakeInputSchema.parse(await readJson(request, 18000));
    if (!process.env.GEMINI_API_KEY && !process.env.OPENAI_API_KEY)
      throw new HttpError(
        503,
        'AI intake is not configured. Add your workload manually below; all calculations work without AI.',
      );
    await rateLimit(request, 'intake', 10);
    // $0.01 reserved per call against a $4.50 global daily budget (UTC).
    if (
      !(await reserveCounter(
        `ai-budget:${new Date().toISOString().slice(0, 10)}`,
        dailyCallLimit(),
      ))
    )
      throw new HttpError(429, 'Today’s AI budget has been reached. Please use the manual form.');
    try {
      return Response.json(await extractWorkloads(description));
    } catch (error) {
      console.error('AI intake failed', error instanceof Error ? error.message : 'Unknown error');
      throw new HttpError(
        502,
        'AI could not reliably extract this workload. Your existing lines are safe. Please use the manual form below.',
      );
    }
  } catch (error) {
    return apiError(error);
  }
}
