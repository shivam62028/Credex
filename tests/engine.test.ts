import { describe, it, expect } from 'vitest';
import {
  calculateReport,
  listCost,
  optimizeLine,
  pricedCost,
  requiredTier,
} from '../src/lib/engine';
import { MODELS, modelById } from '../src/lib/catalog';
import { exampleLines, type Workload } from '../src/lib/schema';
const workload = (patch: Partial<Workload> = {}): Workload => ({ ...exampleLines()[0], ...patch });
describe('deterministic cost engine', () => {
  it('calculates published list cost per million tokens', () => {
    expect(listCost(workload(), modelById('gpt-6.3-astra'))).toBe(4800);
  });
  it('does not divide zero traffic or invent savings', () => {
    const r = calculateReport([workload({ requests: 0 })]);
    expect(r.current).toBe(0);
    expect(r.optimized).toBe(0);
    expect(r.percent).toBe(0);
    expect(r.annualSavings).toBe(0);
  });
  it('keeps every frontier request on a frontier model', () => {
    const r = optimizeLine(workload({ quality: 'frontier' }));
    expect(r.recommended.tiers.chat).toBe(3);
    expect(r.strategy).not.toBe('route');
    expect(r.options.every((o) => o.tier === 3)).toBe(true);
  });
  it('raises the capability floor for code and multi-step tasks', () => {
    expect(requiredTier(workload({ task: 'code', quality: 'balanced' }))).toBe(3);
    expect(requiredTier(workload({ task: 'agentic', quality: 'economy' }))).toBe(2);
    expect(requiredTier(workload({ task: 'extraction', quality: 'economy' }))).toBe(1);
  });
  it('charges the cache warm-up write rather than assuming every prefix is a hit', () => {
    const l = workload({
      requests: 1000,
      inputTokens: 4000,
      outputTokens: 100,
      repeatedPrefix: 0.5,
    });
    const m = modelById('gpt-6.3-astra');
    const expected = (1000 * (2000 * 8 + 2000 * ((19 * 0.4 + 10) / 20) + 100 * 40)) / 1e6;
    expect(pricedCost(l, m, true, false)).toBeCloseTo(expected, 9);
  });
  it('ignores cache discounts below minimum prefix size or at tiny volumes', () => {
    const m = modelById('gpt-6.3-astra');
    const l = workload({ inputTokens: 1000, repeatedPrefix: 0.9 });
    expect(pricedCost(l, m, true, false)).toBe(listCost(l, m));
    const tiny = workload({ requests: 2, repeatedPrefix: 1 });
    expect(pricedCost(tiny, m, true, false)).toBe(listCost(tiny, m));
  });
  it('applies batch discounts only to the delay-tolerant fraction', () => {
    const l = workload({ batchShare: 0.4 });
    const m = modelById(l.modelId);
    expect(pricedCost(l, m, false, true)).toBeCloseTo(listCost(l, m) * 0.8, 9);
  });
  it('does not stack a cache discount on batch tokens', () => {
    const l = workload({ batchShare: 1, repeatedPrefix: 1 });
    const m = modelById(l.modelId);
    expect(pricedCost(l, m, true, true)).toBeCloseTo(listCost(l, m) * 0.5, 9);
  });
  it('does not double-count model replacement and routing', () => {
    for (const m of MODELS) {
      const r = optimizeLine(workload({ modelId: m.id, repeatedPrefix: 0.8, batchShare: 0.5 }));
      expect(r.levers.downgrade === 0 || r.levers.routing === 0).toBe(true);
      const reductions = Object.values(r.levers).reduce((a, b) => a + b, 0);
      expect(reductions + r.optimized).toBeCloseTo(r.baseline, 8);
      expect(reductions).toBeCloseTo(r.savings, 8);
    }
  });
  it('offers a routing scenario when a full downgrade cannot meet the quality floor', () => {
    const r = optimizeLine(
      workload({
        modelId: 'mistral-large-latest',
        inputTokens: 1000,
        outputTokens: 100,
        repeatedPrefix: 0,
      }),
    );
    expect(r.strategy).toBe('route');
    expect(r.split).toBe(0.3);
    expect(r.levers.downgrade).toBe(0);
    expect(r.levers.routing).toBeGreaterThan(0);
  });
  it('honestly reports no extra levers on an efficient setup', () => {
    const r = optimizeLine(
      workload({
        modelId: 'ministral-3b-latest',
        quality: 'economy',
        batchShare: 1,
        batchEnabled: true,
        repeatedPrefix: 0,
      }),
    );
    expect(r.savings).toBeCloseTo(0, 9);
  });
  it('shows the hypothetical commitment separately from headline savings', () => {
    const r = calculateReport(exampleLines());
    expect(r.committedSavings).toBeCloseTo(r.optimized * 0.2, 9);
    expect(r.committedCost).toBeCloseTo(r.optimized * 0.8, 9);
    expect(r.annualSavings).toBeCloseTo((r.current - r.optimized) * 12, 9);
  });
  it('uses the cheaper cache-only scenario in the comparison when batch would increase it', () => {
    const line = workload({
      quality: 'economy',
      inputTokens: 10000,
      outputTokens: 1,
      repeatedPrefix: 1,
      batchShare: 1,
    });
    const option = optimizeLine(line).options.find((o) => o.model.id === 'gpt-6-luna');
    expect(option).toBeDefined();
    expect(option!.monthly).toBeCloseTo(pricedCost(line, option!.model, true, false), 9);
    expect(option!.monthly).toBeLessThan(pricedCost(line, option!.model, true, true));
  });
  it('does not route a below-floor baseline as though its remaining traffic meets the requirement', () => {
    const result = optimizeLine(
      workload({ modelId: 'ministral-3b-latest', quality: 'frontier', repeatedPrefix: 0 }),
    );
    expect(result.strategy).toBe('keep');
    expect(result.reason).toContain('below that floor');
    expect(result.options.every((option) => option.tier === 3)).toBe(true);
  });
  it('never produces a negative or increased optimized bill across representative edge cases', () => {
    for (const m of MODELS)
      for (const batchShare of [0, 0.5, 1])
        for (const quality of ['frontier', 'balanced', 'economy'] as const) {
          const r = optimizeLine(
            workload({
              modelId: m.id,
              quality,
              batchShare,
              repeatedPrefix: 1,
              cacheEnabled: true,
              batchEnabled: true,
            }),
          );
          expect(r.optimized).toBeGreaterThanOrEqual(0);
          expect(r.optimized).toBeLessThanOrEqual(r.baseline + 1e-8);
          expect(Object.values(r.levers).every((n) => n >= 0 && Number.isFinite(n))).toBe(true);
        }
  });
});
