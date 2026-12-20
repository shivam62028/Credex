import { afterEach, describe, it, expect, vi } from 'vitest';
import {
  dailyCallLimit,
  extractWorkloads,
  INTAKE_PROMPT,
  intakeJsonSchema,
} from '../src/lib/intake';
import { exampleLines } from '../src/lib/schema';
afterEach(() => vi.unstubAllEnvs());
describe('AI boundary and cost controls', () => {
  it('uses Gemini when a free-tier key is configured and validates its JSON', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-only');
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        candidates: [
          {
            content: {
              parts: [
                { text: JSON.stringify({ lines: [exampleLines()[0]], notes: 'Review input.' }) },
              ],
            },
          },
        ],
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const result = await extractWorkloads('A sufficiently detailed workload description');
    expect(result.lines[0].modelId).toBe('gpt-6.3-astra');
    expect(fetchMock.mock.calls[0][0]).toContain('gemini-3.5-flash-lite');
    expect(fetchMock.mock.calls[0][1].headers['x-goog-api-key']).toBe('test-only');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.generationConfig.responseJsonSchema.properties.lines.items.required).toContain(
      'requests',
    );
  });
  it('accepts structured output only after schema validation', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          status: 'completed',
          output: [
            {
              content: [
                {
                  type: 'output_text',
                  text: JSON.stringify({
                    lines: [exampleLines()[0]],
                    notes: 'Review the defaults.',
                  }),
                },
              ],
            },
          ],
        }),
      ),
    );
    const r = await extractWorkloads('A sufficiently detailed workload description');
    expect(r.lines[0].requests).toBe(80000);
    const call = vi.mocked(fetch).mock.calls[0];
    const body = JSON.parse(call[1]!.body as string);
    expect(body.store).toBe(false);
    expect(body.max_output_tokens).toBe(2400);
    expect(body.text.format.strict).toBe(true);
  });
  it('rejects truncated, refused, malformed and invalid AI responses', async () => {
    for (const data of [
      { status: 'incomplete', output: [] },
      { status: 'completed', output: [{ content: [{ type: 'refusal' }] }] },
      { status: 'completed', output: [{ content: [{ type: 'output_text', text: 'not-json' }] }] },
      {
        status: 'completed',
        output: [{ content: [{ type: 'output_text', text: '{"lines":[],"notes":""}' }] }],
      },
    ]) {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(data)));
      await expect(
        extractWorkloads('A sufficiently detailed workload description'),
      ).rejects.toThrow();
    }
  });
  it('never retries a paid provider request after an error', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('timeout'));
    vi.stubGlobal('fetch', fn);
    await expect(
      extractWorkloads('A sufficiently detailed workload description'),
    ).rejects.toThrow();
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('cannot raise the hard daily cap through configuration', () => {
    vi.stubEnv('AI_DAILY_CALL_LIMIT', '100000');
    expect(dailyCallLimit()).toBe(450);
    vi.stubEnv('AI_DAILY_CALL_LIMIT', '20');
    expect(dailyCallLimit()).toBe(20);
    vi.stubEnv('AI_DAILY_CALL_LIMIT', 'NaN');
    expect(dailyCallLimit()).toBe(0);
  });
  it('reserves more than the worst-case token charge of an allowed request', () => {
    const maxInputTokens =
      18000 +
      Buffer.byteLength(INTAKE_PROMPT) +
      Buffer.byteLength(JSON.stringify(intakeJsonSchema())) +
      2048;
    const maxCost = (maxInputTokens * 0.1) / 1e6 + (2400 * 0.5) / 1e6;
    expect(maxCost).toBeLessThan(0.01);
    expect(450 * 0.01).toBeLessThan(5);
  });
});
