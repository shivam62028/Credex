import { z } from 'zod';
import { MODELS, TASKS, QUALITIES } from './catalog';
export const editableFields = [
  'name',
  'modelId',
  'requests',
  'inputTokens',
  'outputTokens',
  'task',
  'quality',
  'repeatedPrefix',
  'batchShare',
  'cacheEnabled',
  'batchEnabled',
] as const;
export const workloadSchema = z
  .object({
    id: z.string().min(1).max(80),
    name: z.string().trim().min(1).max(80),
    modelId: z.enum(MODELS.map((m) => m.id) as [string, ...string[]]),
    requests: z.number().int().min(0).max(100_000_000),
    inputTokens: z.number().int().min(1).max(80000),
    outputTokens: z.number().int().min(1).max(16000),
    task: z.enum(Object.keys(TASKS) as [keyof typeof TASKS, ...(keyof typeof TASKS)[]]),
    quality: z.enum(
      Object.keys(QUALITIES) as [keyof typeof QUALITIES, ...(keyof typeof QUALITIES)[]],
    ),
    repeatedPrefix: z.number().min(0).max(1),
    batchShare: z.number().min(0).max(1),
    cacheEnabled: z.boolean(),
    batchEnabled: z.boolean(),
    inferred: z.array(z.enum(editableFields)).max(editableFields.length),
  })
  .strict();
export type Workload = z.infer<typeof workloadSchema>;
export const reportInputSchema = z
  .object({ lines: z.array(workloadSchema).min(1).max(10) })
  .strict()
  .superRefine(({ lines }, ctx) => {
    if (new Set(lines.map((l) => l.id)).size !== lines.length)
      ctx.addIssue({ code: 'custom', message: 'Workload IDs must be unique.' });
  });
export const intakeOutputSchema = z
  .object({ lines: z.array(workloadSchema).min(1).max(5), notes: z.string().max(1200) })
  .strict();
export const intakeInputSchema = z
  .object({ description: z.string().trim().min(20).max(4000) })
  .strict();
export const leadSchema = z
  .object({
    reportId: z.string().uuid(),
    email: z.email().max(254),
    company: z.string().trim().max(100).default(''),
    role: z.string().trim().max(100).default(''),
    spendBand: z.enum(['', 'under-100', '100-1000', '1000-10000', '10000+']).default(''),
    intent: z.enum(['report', 'call', 'alerts']),
    consent: z.literal(true),
    website: z.string().max(100).default(''),
  })
  .strict();
export function exampleLines(): Workload[] {
  return [
    {
      id: 'support',
      name: 'Customer support assistant',
      modelId: 'gpt-6.3-astra',
      requests: 80000,
      inputTokens: 4500,
      outputTokens: 600,
      task: 'chat',
      quality: 'balanced',
      repeatedPrefix: 0.6,
      batchShare: 0,
      cacheEnabled: false,
      batchEnabled: false,
      inferred: [],
    },
    {
      id: 'tickets',
      name: 'Nightly ticket classification',
      modelId: 'claude-sonnet-5-5',
      requests: 200000,
      inputTokens: 1200,
      outputTokens: 120,
      task: 'extraction',
      quality: 'economy',
      repeatedPrefix: 0.2,
      batchShare: 1,
      cacheEnabled: false,
      batchEnabled: false,
      inferred: [],
    },
  ];
}
