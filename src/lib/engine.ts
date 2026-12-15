import { MODELS, modelById, type Model, type Task, type Tier, PRICE_CHECKED } from './catalog';
import type { Workload } from './schema';
export const money = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: n < 100 ? 2 : 0,
  }).format(n);
export const EASY_SPLITS: Record<Task, number> = {
  chat: 0.3,
  extraction: 0.6,
  summarisation: 0.4,
  code: 0.15,
  rag: 0.2,
  agentic: 0.1,
};
export function requiredTier(line: Workload): Tier {
  if (line.quality === 'frontier') return 3;
  if (line.quality === 'balanced') return line.task === 'agentic' || line.task === 'code' ? 3 : 2;
  return line.task === 'agentic' || line.task === 'code' || line.task === 'rag' ? 2 : 1;
}
export function listCost(line: Workload, model: Model): number {
  return (
    (line.requests * (line.inputTokens * model.input + line.outputTokens * model.output)) / 1e6
  );
}
export function pricedCost(line: Workload, model: Model, cache: boolean, batch: boolean): number {
  const batchFraction = batch && model.batch < 1 ? line.batchShare : 0;
  const batchCost = listCost(line, model) * batchFraction * model.batch;
  const realtime = line.requests * (1 - batchFraction);
  let input = line.inputTokens * model.input;
  const prefix = Math.floor(line.inputTokens * line.repeatedPrefix);
  if (
    cache &&
    model.cacheRead !== undefined &&
    prefix >= (model.cacheMin ?? 4096) &&
    realtime >= 20
  ) {
    const effectiveRead = (model.cacheRead * 19 + (model.cacheWrite ?? model.input)) / 20;
    input -= prefix * Math.max(0, model.input - effectiveRead);
  }
  return batchCost + (realtime * (input + line.outputTokens * model.output)) / 1e6;
}
export type Levers = { downgrade: number; routing: number; caching: number; batch: number };
export function optimizeLine(line: Workload) {
  const current = modelById(line.modelId),
    minTier = requiredTier(line);
  const baseline = pricedCost(line, current, line.cacheEnabled, line.batchEnabled);
  const eligible = MODELS.filter(
    (m) =>
      m.tiers[line.task] >= minTier &&
      line.inputTokens + line.outputTokens <= m.context &&
      line.outputTokens <= m.maxOutput,
  );
  const options = eligible
    .map((model) => ({
      model,
      monthly: Math.min(pricedCost(line, model, true, false), pricedCost(line, model, true, true)),
      tier: model.tiers[line.task],
    }))
    .sort((a, b) => a.monthly - b.monthly || a.model.id.localeCompare(b.model.id));
  const candidates = [
    { model: current, split: 0, strategy: 'keep' as 'keep' | 'switch' | 'route' },
  ];
  for (const { model } of options)
    if (model.id !== current.id) candidates.push({ model, split: 1, strategy: 'switch' });
  if (line.quality !== 'frontier' && current.tiers[line.task] >= minTier)
    for (const model of MODELS.filter(
      (m) =>
        m.tiers[line.task] >= Math.max(1, minTier - 1) &&
        m.id !== current.id &&
        m.context >= line.inputTokens + line.outputTokens,
    ))
      candidates.push({ model, split: EASY_SPLITS[line.task], strategy: 'route' });
  const evaluate = (candidate: (typeof candidates)[number], cache: boolean, batch: boolean) => {
    // Evaluate each routed group at its own volume. Six easy requests cannot
    // qualify for a cache hit-rate assumption that requires twenty uses.
    const currentVolume = candidate.strategy === 'keep' ? 1 : 1 - candidate.split;
    const currentCost = pricedCost(
      { ...line, requests: line.requests * currentVolume },
      current,
      cache || line.cacheEnabled,
      batch || line.batchEnabled,
    );
    if (candidate.strategy === 'keep') return currentCost;
    return (
      currentCost +
      pricedCost(
        { ...line, requests: line.requests * candidate.split },
        candidate.model,
        cache,
        batch,
      )
    );
  };
  const viable = candidates.filter(
    (c) =>
      evaluate(c, false, false) <= baseline + 1e-9 &&
      Math.min(evaluate(c, true, false), evaluate(c, true, true)) <= baseline + 1e-9,
  );
  viable.sort(
    (a, b) =>
      Math.min(evaluate(a, true, true), evaluate(a, true, false)) -
      Math.min(evaluate(b, true, true), evaluate(b, true, false)),
  );
  const best = viable[0] ?? candidates[0];
  const afterModel = evaluate(best, false, false),
    afterCache = evaluate(best, true, false),
    final = evaluate(best, true, true);
  const afterBatch = Math.min(afterCache, final);
  const levers: Levers = {
    downgrade: best.strategy === 'switch' ? Math.max(0, baseline - afterModel) : 0,
    routing: best.strategy === 'route' ? Math.max(0, baseline - afterModel) : 0,
    caching: Math.max(0, afterModel - afterCache),
    batch: Math.max(0, afterCache - afterBatch),
  };
  const optimized = Math.max(0, baseline - Object.values(levers).reduce((a, b) => a + b, 0));
  return {
    line,
    current,
    recommended: best.model,
    strategy: best.strategy,
    split: best.split,
    baseline,
    optimized,
    savings: baseline - optimized,
    levers,
    options: options.slice(0, 3),
    requiredTier: minTier,
    reason:
      best.strategy === 'route'
        ? `Route an assumed ${Math.round(best.split * 100)}% of easy requests to ${best.model.name}; keep the rest on ${current.name}. Validate the split before rollout.`
        : best.strategy === 'switch'
          ? `${best.model.name} meets our task-tier floor at a lower estimated cost; run your own quality evaluation before switching.`
          : current.tiers[line.task] < minTier
            ? 'No cheaper model meets the selected quality floor. Your current model is below that floor too; review the options and budget for a quality upgrade.'
            : 'Keep your model. Only apply caching or batch where it reduces your bill.',
  };
}
export function calculateReport(lines: Workload[]) {
  const results = lines.map(optimizeLine),
    current = results.reduce((a, r) => a + r.baseline, 0),
    optimized = results.reduce((a, r) => a + r.optimized, 0);
  const savings = Math.max(0, current - optimized);
  return {
    version: 1,
    priceChecked: PRICE_CHECKED,
    results,
    current,
    optimized,
    savings,
    annualSavings: savings * 12,
    percent: current ? (savings / current) * 100 : 0,
    committedCost: optimized * 0.8,
    committedSavings: optimized * 0.2,
    levers: results.reduce(
      (acc, r) => {
        for (const key of Object.keys(acc) as (keyof Levers)[]) acc[key] += r.levers[key];
        return acc;
      },
      { downgrade: 0, routing: 0, caching: 0, batch: 0 } as Levers,
    ),
  };
}
export type Report = ReturnType<typeof calculateReport>;
