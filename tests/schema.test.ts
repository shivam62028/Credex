import { describe, it, expect } from 'vitest';
import {
  exampleLines,
  intakeOutputSchema,
  reportInputSchema,
  leadSchema,
  intakeInputSchema,
} from '../src/lib/schema';
describe('untrusted LLM and visitor payloads', () => {
  it('accepts a complete structured intake with explicit inferred fields', () => {
    expect(
      intakeOutputSchema.safeParse({
        lines: [{ ...exampleLines()[0], inferred: ['requests', 'inputTokens'] }],
        notes: 'Review token estimates.',
      }).success,
    ).toBe(true);
  });
  it('rejects hallucinated model IDs from an LLM', () => {
    expect(
      intakeOutputSchema.safeParse({
        lines: [{ ...exampleLines()[0], modelId: 'imaginary-super-model' }],
        notes: '',
      }).success,
    ).toBe(false);
  });
  it('rejects negative volumes, string numbers and out-of-range fractions', () => {
    for (const patch of [
      { requests: -1 },
      { requests: '80000' },
      { repeatedPrefix: 30 },
      { batchShare: 1.1 },
      { outputTokens: Infinity },
    ])
      expect(
        intakeOutputSchema.safeParse({ lines: [{ ...exampleLines()[0], ...patch }], notes: '' })
          .success,
      ).toBe(false);
  });
  it('rejects unknown properties, unsupported inferred fields and missing flags', () => {
    for (const line of [
      { ...exampleLines()[0], email: 'private@example.com' },
      { ...exampleLines()[0], inferred: ['savings'] },
      { ...exampleLines()[0], cacheEnabled: undefined },
    ])
      expect(intakeOutputSchema.safeParse({ lines: [line], notes: '' }).success).toBe(false);
  });
  it('limits the number of AI lines and rejects empty extraction', () => {
    expect(intakeOutputSchema.safeParse({ lines: [], notes: '' }).success).toBe(false);
    expect(
      intakeOutputSchema.safeParse({ lines: Array(6).fill(exampleLines()[0]), notes: '' }).success,
    ).toBe(false);
  });
  it('rejects duplicate workload IDs before persistence', () => {
    expect(
      reportInputSchema.safeParse({ lines: [exampleLines()[0], exampleLines()[0]] }).success,
    ).toBe(false);
  });
  it('requires explicit email consent and a valid saved report ID', () => {
    const valid = {
      reportId: '7cfec6b3-c2fa-4ac2-86cc-043646cf050f',
      email: 'dev@example.com',
      intent: 'report',
      consent: true,
    };
    expect(leadSchema.safeParse(valid).success).toBe(true);
    expect(leadSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(leadSchema.safeParse({ ...valid, email: 'bad' }).success).toBe(false);
  });
  it('bounds descriptions before calling the LLM', () => {
    expect(intakeInputSchema.safeParse({ description: 'x'.repeat(4001) }).success).toBe(false);
    expect(intakeInputSchema.safeParse({ description: 'short' }).success).toBe(false);
  });
});
