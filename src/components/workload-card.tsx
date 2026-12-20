'use client';
import { useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { MODELS, PROVIDERS, TASKS, QUALITIES, modelById, type Provider } from '@/lib/catalog';
import type { Workload, editableFields } from '@/lib/schema';
export function WorkloadCard({
  line,
  index,
  update,
  remove,
  removable,
}: {
  line: Workload;
  index: number;
  update: (patch: Partial<Workload>) => void;
  remove: () => void;
  removable: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const model = modelById(line.modelId);
  const label = (field: (typeof editableFields)[number], text: string) => (
    <>
      {text}
      {line.inferred.includes(field) && <span className="inferred">Estimated</span>}
    </>
  );
  return (
    <section className="panel workload-card">
      <div className="workload-card-header">
        <button
          type="button"
          className="collapse-toggle"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-label={`${expanded ? 'Collapse' : 'Expand'} workload ${String(index + 1).padStart(2, '0')}`}
        >
          <span className="workload-number">{String(index + 1).padStart(2, '0')}</span>
          <ChevronDown size={14} className={expanded ? '' : 'rotated'} />
        </button>
        <input
          className="workload-name"
          aria-label={`Workload ${index + 1} name`}
          value={line.name}
          maxLength={80}
          required
          onChange={(e) => update({ name: e.target.value })}
        />
        <button
          type="button"
          className="icon-button delete-button"
          aria-label={`Remove workload ${index + 1}`}
          onClick={remove}
          disabled={!removable}
        >
          <Trash2 size={15} />
        </button>
      </div>
      {expanded && (
        <div className="workload-body">
          <div className="field-grid two">
            <label>
              Provider
              <select
                value={model.provider}
                onChange={(e) =>
                  update({
                    modelId: MODELS.find((m) => m.provider === (e.target.value as Provider))!.id,
                  })
                }
              >
                {PROVIDERS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              {label('modelId', 'Current model')}
              <select value={line.modelId} onChange={(e) => update({ modelId: e.target.value })}>
                {MODELS.filter((m) => m.provider === model.provider).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="field-grid three">
            <label>
              {label('requests', 'Requests / month')}
              <input
                type="number"
                min={0}
                max={100000000}
                step={1}
                required
                value={line.requests}
                onChange={(e) => update({ requests: e.target.valueAsNumber || 0 })}
              />
            </label>
            <label>
              {label('inputTokens', 'Avg. input tokens')}
              <input
                type="number"
                min={1}
                max={80000}
                step={1}
                required
                value={line.inputTokens}
                onChange={(e) => update({ inputTokens: e.target.valueAsNumber || 0 })}
              />
            </label>
            <label>
              {label('outputTokens', 'Avg. output tokens')}
              <input
                type="number"
                min={1}
                max={16000}
                step={1}
                required
                value={line.outputTokens}
                onChange={(e) => update({ outputTokens: e.target.valueAsNumber || 0 })}
              />
            </label>
          </div>
          <p className="token-summary">
            Monthly input:{' '}
            <b>{(line.requests * line.inputTokens).toLocaleString('en-US')} tokens</b> (
            {line.requests.toLocaleString('en-US')} requests ×{' '}
            {line.inputTokens.toLocaleString('en-US')} each). Input tokens include the system
            prompt, user text, and any context sent with each call.
          </p>
          <div className="field-grid two">
            <label>
              {label('task', 'What’s the task?')}
              <select
                value={line.task}
                onChange={(e) => update({ task: e.target.value as Workload['task'] })}
              >
                {Object.entries(TASKS).map(([v, text]) => (
                  <option key={v} value={v}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {label('quality', 'Quality requirement')}
              <select
                value={line.quality}
                onChange={(e) => update({ quality: e.target.value as Workload['quality'] })}
              >
                {Object.entries(QUALITIES).map(([v, text]) => (
                  <option key={v} value={v}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="slider-grid">
            <label>
              <span>
                {label('repeatedPrefix', 'Repeated input')}
                <b>{Math.round(line.repeatedPrefix * 100)}%</b>
              </span>
              <input
                aria-label={`${line.name}: repeated input percentage`}
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(line.repeatedPrefix * 100)}
                onChange={(e) => update({ repeatedPrefix: Number(e.target.value) / 100 })}
              />
              <small>Shared system prompt or context</small>
            </label>
            <label>
              <span>
                {label('batchShare', 'Can wait 24 hours')}
                <b>{Math.round(line.batchShare * 100)}%</b>
              </span>
              <input
                aria-label={`${line.name}: batchable requests percentage`}
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(line.batchShare * 100)}
                onChange={(e) => update({ batchShare: Number(e.target.value) / 100 })}
              />
              <small>Non-urgent requests eligible for batch</small>
            </label>
          </div>
          <details className="existing-options">
            <summary>Already using pricing discounts?</summary>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={line.cacheEnabled}
                  onChange={(e) => update({ cacheEnabled: e.target.checked })}
                />
                {label('cacheEnabled', 'Caching already enabled')}
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={line.batchEnabled}
                  onChange={(e) => update({ batchEnabled: e.target.checked })}
                />
                {label('batchEnabled', 'Batch already enabled')}
              </label>
            </div>
            <p className="field-hint">
              Your baseline will include these discounts with the same eligibility assumptions.
            </p>
          </details>
        </div>
      )}
    </section>
  );
}
