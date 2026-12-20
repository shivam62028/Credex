import { describe, expect, it } from 'vitest';
import { importUsageCsv } from '../src/lib/usage-import';

describe('usage CSV import', () => {
  it('turns monthly totals into reviewable per-request averages', () => {
    const [line] = importUsageCsv(
      'model,requests,input_tokens,output_tokens\ngpt-6.3-astra,10000,15000000,3000000',
    );
    expect(line).toMatchObject({
      modelId: 'gpt-6.3-astra',
      requests: 10000,
      inputTokens: 1500,
      outputTokens: 300,
      repeatedPrefix: 0,
      batchShare: 0,
    });
    expect(line.inferred).toContain('quality');
  });

  it('rejects unknown models and invalid averages instead of inventing prices', () => {
    expect(() =>
      importUsageCsv('model,requests,input_tokens,output_tokens\nunknown,10,100,100'),
    ).toThrow('catalogue');
    expect(() =>
      importUsageCsv('model,requests,input_tokens,output_tokens\ngpt-6.3-astra,10,1,100'),
    ).toThrow('out-of-range');
  });
});
