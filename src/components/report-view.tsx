'use client';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  FileText,
  Layers3,
  LoaderCircle,
  ShieldCheck,
  TrendingDown,
  Zap,
} from 'lucide-react';
import { TASKS, TIER_NAMES } from '@/lib/catalog';
import { money, type Report } from '@/lib/engine';
import type { Intent } from '@/lib/client';
export function ReportView({
  report,
  actionStatus,
  onShare,
  onLead,
  sharing = false,
  publicReport = false,
}: {
  report: Report;
  actionStatus?: React.ReactNode;
  onShare?: () => void;
  onLead?: (intent: Intent) => void;
  sharing?: boolean;
  publicReport?: boolean;
}) {
  const [openLine, setOpenLine] = useState<number | null>(0);
  const levers = [
    { key: 'downgrade', label: 'Model right-sizing', color: 'green' },
    { key: 'routing', label: 'Smart routing', color: 'lilac' },
    { key: 'caching', label: 'Prompt caching', color: 'mint' },
    { key: 'batch', label: 'Batch processing', color: 'sand' },
  ] as const;
  function download() {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meterline-report.json';
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <div className="report-stats">
        <div className="stat-card">
          <span>
            CURRENT MONTHLY SPEND <span className="stat-dot gray" />
          </span>
          <strong>
            {money(report.current)}
            <small>/mo</small>
          </strong>
          <p>Your current models and selected discounts</p>
        </div>
        <div className="stat-card optimized">
          <span>
            OPTIMIZED MONTHLY SPEND <span className="stat-dot" />
          </span>
          <strong>
            {money(report.optimized)}
            <small>/mo</small>
          </strong>
          <p>
            <TrendingDown size={14} /> {report.percent.toFixed(1)}% less, before commitments
          </p>
        </div>
        <div className="stat-card annual">
          <span>
            ANNUAL POTENTIAL SAVINGS <ArrowUpRight size={17} />
          </span>
          <strong>{money(report.annualSavings)}</strong>
          <p>{money(report.savings)} in potential monthly savings</p>
        </div>
      </div>
      <div className="report-actions">
        <span>
          <ShieldCheck size={14} />{' '}
          {onShare
            ? 'Anyone with a public link can see models, volumes, and savings.'
            : 'Estimates use published prices.'}
        </span>
        <div>
          <button className="button secondary small" onClick={download}>
            <Download size={14} /> Download JSON
          </button>
          {onShare && (
            <button className="button dark small" onClick={onShare} disabled={sharing}>
              {sharing ? <LoaderCircle size={14} className="spin" /> : <Copy size={14} />} Copy
              public link
            </button>
          )}
        </div>
      </div>
      {actionStatus}
      <div className="results-grid">
        <section className="panel savings-panel">
          <div className="panel-heading">
            <div>
              <h2>Where the savings come from</h2>
              <p>Applied in this order. Every dollar counted once.</p>
            </div>
            <span className="icon-square neutral">
              <Layers3 size={18} />
            </span>
          </div>
          <div
            className="stacked-chart"
            role="img"
            aria-label={
              levers.map((l) => `${l.label}: ${money(report.levers[l.key])}`).join(', ') +
              `, optimized spend: ${money(report.optimized)}`
            }
          >
            {levers.map((l) => (
              <span
                key={l.key}
                className={`bar-${l.color}`}
                style={{
                  width: `${report.current ? (report.levers[l.key] / report.current) * 100 : 0}%`,
                }}
              />
            ))}
            <span
              className="bar-remaining"
              style={{
                width: `${report.current ? (report.optimized / report.current) * 100 : 100}%`,
              }}
            />
          </div>
          <div className="chart-endpoints">
            <span>{money(report.current)} today</span>
            <b>{money(report.optimized)} optimized</b>
          </div>
          <div className="lever-rows">
            {levers.map((l, i) => (
              <div key={l.key}>
                <span>
                  <span className={`legend-dot bar-${l.color}`} />
                  <small>0{i + 1}</small> {l.label}
                </span>
                <strong>−{money(report.levers[l.key])}</strong>
              </div>
            ))}
          </div>
          <p className="field-hint">
            Model replacement and routing are alternative strategies per workload. Cache estimates
            include one write per 20 uses; batch traffic does not receive an additional cache
            discount.
          </p>
        </section>
        <section className="commit-card">
          <div className="eyebrow">
            <Zap size={14} /> ONE MORE POSSIBILITY
          </div>
          <h2>Committed capacity</h2>
          <p>
            Illustrative Meterline committed capacity: a flat{' '}
            <b>20% off the remaining list-price estimate.</b>
          </p>
          <div className="commit-number">
            <strong>{money(report.committedSavings)}</strong>
            <span>extra / month</span>
          </div>
          <div className="commit-total">
            <span>With committed capacity</span>
            <b>{money(report.committedCost)}/mo</b>
          </div>
          <small>
            Separate from your headline savings. Assumed discount; not an available commercial
            quote. Meterline is fictional.
          </small>
          {onLead && report.savings > 1000 && (
            <button className="button green" disabled={sharing} onClick={() => onLead('call')}>
              Explore a Meterline call <ArrowUpRight size={16} />
            </button>
          )}
        </section>
      </div>
      <section className="panel breakdown-panel">
        <div className="panel-heading">
          <div>
            <h2>Recommendations by workload</h2>
            <p>Review the suggested changes and compare eligible models.</p>
          </div>
          <span className="tag">{report.results.length} WORKLOADS</span>
        </div>
        {report.results.map((r, i) => (
          <article className="result-line" key={r.line.id}>
            <button
              className="result-line-top"
              onClick={() => setOpenLine(openLine === i ? null : i)}
              aria-expanded={openLine === i}
            >
              <span className="workload-number">{String(i + 1).padStart(2, '0')}</span>
              <span className="result-line-name">
                <b>{r.line.name}</b>
                <small>
                  {r.line.requests.toLocaleString('en-US')} requests / mo · {TASKS[r.line.task]}
                </small>
              </span>
              <span className="line-saving">
                <b>
                  {money(r.savings)}
                  <small>/mo saved</small>
                </b>
                <ChevronDown size={15} className={openLine === i ? '' : 'rotated'} />
              </span>
            </button>
            {openLine === i && (
              <div className="result-line-body">
                <div className="model-transition">
                  <div>
                    <small>CURRENT</small>
                    <b>{r.current.name}</b>
                    <span>{money(r.baseline)}/mo</span>
                  </div>
                  <ArrowRight size={20} />
                  <div>
                    <small>
                      {r.strategy === 'route'
                        ? `${Math.round(r.split * 100)}% EASY-REQUEST ROUTING`
                        : 'RECOMMENDED SCENARIO'}
                    </small>
                    <b>{r.recommended.name}</b>
                    <span>{money(r.optimized)}/mo</span>
                  </div>
                </div>
                <p className="reason">
                  <Check size={15} />
                  {r.reason}
                </p>
                <h3>Top three full-model options</h3>
                <p className="field-hint">
                  Eligible for {TIER_NAMES[r.requiredTier].toLowerCase()} quality on this task. Each
                  estimate includes eligible cache and batch pricing; routing is compared
                  separately.
                </p>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Model</th>
                        <th>Task tier</th>
                        <th>Estimated / mo</th>
                        <th>Trade-off</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.options.map((o) => (
                        <tr key={o.model.id}>
                          <td>
                            <a href={o.model.source} target="_blank" rel="noreferrer">
                              {o.model.name}
                              <ArrowUpRight size={11} />
                            </a>
                            <small>{o.model.provider}</small>
                          </td>
                          <td>
                            <span className="tier-tag">{TIER_NAMES[o.tier]}</span>
                          </td>
                          <td>
                            <b>{money(o.monthly)}</b>
                          </td>
                          <td>
                            {o.tier === 3
                              ? 'Higher capability; higher token cost.'
                              : o.tier === 2
                                ? 'General-purpose; test domain accuracy.'
                                : 'Narrow tasks; evaluate edge cases.'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="line-assumptions">
                  <span>
                    {r.line.inputTokens.toLocaleString('en-US')} input /{' '}
                    {r.line.outputTokens.toLocaleString('en-US')} output tokens
                  </span>
                  <span>{Math.round(r.line.repeatedPrefix * 100)}% repeated prefix</span>
                  <span>{Math.round(r.line.batchShare * 100)}% can wait</span>
                </div>
              </div>
            )}
          </article>
        ))}
      </section>
      {onLead && (
        <section className={`save-cta ${report.savings < 50 ? 'efficient' : ''}`}>
          <span className="icon-square">
            {report.savings < 50 ? <Check size={24} /> : <FileText size={24} />}
          </span>
          <div>
            <h2>
              {report.savings < 50
                ? 'Estimated savings are under $50 a month'
                : 'Email yourself a copy'}
            </h2>
            <p>
              {report.savings < 50
                ? 'There’s less than $50/month left to save. Register interest in future price alerts. Emailing creates a public link with your models and volumes.'
                : 'Emailing creates a public report link with your models and volumes. Your email and company details stay private.'}
            </p>
          </div>
          <button
            className="button dark"
            disabled={sharing}
            onClick={() => onLead(report.savings < 50 ? 'alerts' : 'report')}
          >
            {sharing ? <LoaderCircle size={15} className="spin" /> : null}
            {report.savings < 50 ? 'Price alert signup' : 'Email my report'}
            <ArrowRight size={15} />
          </button>
        </section>
      )}
      <div className="report-disclaimer">
        <Clock3 size={15} />
        <p>
          USD list prices checked {report.priceChecked}. Token counts are held constant across
          models. Reasoning tokens, tools, tax, regional premiums, and minimum commitments are
          excluded. Quality tiers and routing splits are judgment calls, not measured accuracy
          guarantees.{' '}
          {publicReport &&
            'This is an immutable public snapshot; no email or company fields are included.'}
        </p>
      </div>
    </>
  );
}
