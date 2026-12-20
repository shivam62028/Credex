'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  FileText,
  LoaderCircle,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import { Brand, Footer } from './brand';
import { PRICE_CHECKED } from '@/lib/catalog';
import { exampleLines, reportInputSchema, intakeOutputSchema, type Workload } from '@/lib/schema';
import { calculateReport, money, type Report } from '@/lib/engine';
import { WorkloadCard } from './workload-card';
import { ReportView } from './report-view';
import { ModalFrame } from './modal-frame';
import { Methodology } from './methodology';
import { LeadForm } from './lead-form';
import { post, type Intent } from '@/lib/client';
const DRAFT_KEY = 'meterline-draft-v1';
const EXAMPLE_REPORT = calculateReport(exampleLines());
type Saved = { id: string; url: string; savings: number; created: string };
type Modal = 'methodology' | 'how' | 'reports' | 'lead' | null;
export function Optimizer() {
  const [lines, setLines] = useState<Workload[]>(exampleLines),
    [hydrated, setHydrated] = useState(false),
    [description, setDescription] = useState(''),
    [intakeBusy, setIntakeBusy] = useState(false),
    [message, setMessage] = useState(''),
    [notes, setNotes] = useState(''),
    [report, setReport] = useState<Report | null>(null),
    [modal, setModal] = useState<Modal>(null),
    [intent, setIntent] = useState<Intent>('report'),
    [saved, setSaved] = useState<Saved[]>([]),
    [share, setShare] = useState<{ id: string; url: string } | null>(null),
    [sharing, setSharing] = useState(false),
    [error, setError] = useState('');
  const editor = useRef<HTMLFormElement>(null),
    results = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Browser-only storage is restored once after hydration.
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      const parsed = reportInputSchema.safeParse(draft);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Restore a browser-only draft after hydration.
      if (parsed.success) setLines(parsed.data.lines);
      const history = JSON.parse(localStorage.getItem('meterline-reports') || '[]');
      if (Array.isArray(history))
        setSaved(
          history.filter((s) => typeof s.id === 'string' && typeof s.url === 'string').slice(0, 20),
        );
    } catch {
      /* A corrupt or blocked local store must not break the calculator. */
    }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated)
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ lines }));
      } catch {
        /* Private browsing may disable storage. */
      }
  }, [lines, hydrated]);
  const update = (id: string, patch: Partial<Workload>) => {
    setLines((ls) =>
      ls.map((l) =>
        l.id === id ? { ...l, ...patch, inferred: l.inferred.filter((f) => !(f in patch)) } : l,
      ),
    );
    setShare(null);
  };
  async function intake() {
    setMessage('');
    setError('');
    setIntakeBusy(true);
    try {
      const extracted = intakeOutputSchema.parse(await post('/api/intake', { description }));
      setLines(extracted.lines);
      setNotes(extracted.notes);
      setMessage('Draft ready. Check the fields marked Estimated before you calculate.');
      setReport(null);
      setShare(null);
      editor.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'AI is unavailable. Please use the manual form.');
    } finally {
      setIntakeBusy(false);
    }
  }
  function calculate(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (intakeBusy) return;
    const parsed = reportInputSchema.safeParse({ lines });
    if (!parsed.success) {
      setError(parsed.error.issues.map((i) => i.message).join(' '));
      return;
    }
    setMessage('');
    setReport(calculateReport(parsed.data.lines));
    setShare(null);
    setTimeout(() => results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
  }
  async function createShare() {
    if (!report) return null;
    if (share) return share;
    setSharing(true);
    setError('');
    try {
      const data = await post('/api/reports', { lines: report.results.map(({ line }) => line) });
      const link = { id: String(data.id), url: String(data.url) };
      setShare(link);
      const history = [
        { ...link, savings: report.savings, created: new Date().toISOString() },
        ...saved,
      ].slice(0, 20);
      setSaved(history);
      try {
        localStorage.setItem('meterline-reports', JSON.stringify(history));
      } catch {}
      return link;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create public report.');
      return null;
    } finally {
      setSharing(false);
    }
  }
  async function shareReport() {
    const link = await createShare();
    if (link) {
      try {
        await navigator.clipboard.writeText(link.url);
        setMessage(
          'Public report link copied. Models, volumes, and savings are visible to anyone with the link.',
        );
      } catch {
        setMessage(`Your public report: ${link.url}`);
      }
    }
  }
  async function openLead(nextIntent: Intent) {
    setIntent(nextIntent);
    const link = await createShare();
    if (link) setModal('lead');
  }
  return (
    <div className="app-shell">
      <header className="topbar">
        <Brand />
        <nav aria-label="Main navigation">
          <button
            className="nav-item active"
            disabled={sharing || intakeBusy}
            onClick={() => {
              setReport(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Optimizer
          </button>
          <button className="nav-item" onClick={() => setModal('reports')}>
            My reports <span className="tiny-count">{saved.length}</span>
          </button>
          <button className="nav-item" onClick={() => setModal('how')}>
            How it works
          </button>
        </nav>
        <button className="method-link" onClick={() => setModal('methodology')}>
          Behind the numbers <ArrowUpRight size={15} />
        </button>
      </header>
      <main id="main" className="main-wrap">
        <div className="breadcrumb">
          <span>LLM cost optimizer</span>
          <span className="live-pill">
            <span /> Pricing checked {PRICE_CHECKED}
          </span>
        </div>
        {!report && (
          <section className="hero">
            <div>
              <h1>
                Estimate your <span>LLM costs</span>
              </h1>
              <p>
                Enter your monthly usage to compare models and see how much caching, routing, or
                batch processing could save.
              </p>
              <button
                className="button green hero-cta"
                onClick={() => {
                  editor.current?.scrollIntoView({ block: 'start' });
                  editor.current?.focus({ preventScroll: true });
                }}
              >
                Enter your usage <ArrowRight size={16} />
              </button>
            </div>
            <div className="hero-art">
              <div className="art-label">
                <TrendingDown size={17} /> Example estimate
              </div>
              <h2>Support chat and ticket tagging</h2>
              <dl className="example-costs">
                <div>
                  <dt>Current monthly cost</dt>
                  <dd>{money(EXAMPLE_REPORT.current)}</dd>
                </div>
                <div>
                  <dt>Estimated monthly cost</dt>
                  <dd>{money(EXAMPLE_REPORT.optimized)}</dd>
                </div>
              </dl>
              <p>Calculated from the two sample workloads in the editor.</p>
            </div>
          </section>
        )}
        {report ? (
          <div ref={results} className="results-anchor">
            <div className="section-heading">
              <div>
                <h1 className="report-title">Your cost estimate</h1>
                <p className="muted">
                  {report.results.length} {report.results.length === 1 ? 'workload' : 'workloads'} ·
                  USD
                </p>
              </div>
              <button
                className="button secondary"
                disabled={sharing}
                onClick={() => {
                  setReport(null);
                  setError('');
                  setMessage('');
                }}
              >
                Edit workloads <ArrowUpRight size={15} />
              </button>
            </div>
            <ReportView
              report={report}
              onShare={shareReport}
              onLead={openLead}
              sharing={sharing}
              actionStatus={
                <div className="status-area" aria-live="polite">
                  {message && (
                    <p className="notice">
                      {message}
                      {share && (
                        <a href={share.url}>
                          {' '}
                          Open report <ExternalLink size={13} />
                        </a>
                      )}
                    </p>
                  )}
                  {error && (
                    <p className="error-message" role="alert">
                      {error}
                    </p>
                  )}
                </div>
              }
            />
          </div>
        ) : (
          <div className="workspace-grid">
            <div className="workspace-main">
              <section className="panel intake-panel">
                <div className="panel-heading">
                  <div className="heading-with-icon">
                    <span className="icon-square lilac">
                      <Sparkles size={18} />
                    </span>
                    <div>
                      <h2>Start with a description</h2>
                      <p>Your words. We’ll handle the token counts.</p>
                    </div>
                  </div>
                  <span className="tag">AI ASSISTED</span>
                </div>
                <label className="sr-only" htmlFor="description">
                  Describe your LLM workload
                </label>
                <textarea
                  id="description"
                  maxLength={4000}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="We run a support bot on a frontier model, about 80k chats a month, with a long system prompt. We also tag 200k tickets overnight…"
                />
                <div className="intake-bottom">
                  <button
                    className="text-button example-button"
                    onClick={() =>
                      setDescription(
                        'We use GPT-6.3 Astra for a customer support bot: 80,000 API requests per month, 4500 input tokens and 600 output tokens per request. 60% repeated system prompt. Good enough quality is fine. We also classify 200,000 tickets a month on Claude Sonnet 5.5, 1200 input tokens and 120 output tokens, all can wait 24 hours. Cheapest that works. Caching and batch are not currently enabled.',
                      )
                    }
                  >
                    <FileText size={13} /> Try an example
                  </button>
                  <button
                    className="button dark small"
                    disabled={intakeBusy || description.trim().length < 20}
                    onClick={intake}
                  >
                    {intakeBusy ? (
                      <LoaderCircle className="spin" size={14} />
                    ) : (
                      <Sparkles size={14} />
                    )}{' '}
                    {intakeBusy ? 'Extracting…' : 'Build my workload'}{' '}
                    {!intakeBusy && <ArrowRight size={14} />}
                  </button>
                </div>
                <p className="field-hint">
                  <LockKeyhole size={11} /> Sent to OpenAI only when you click. Leave out secrets
                  and personal data.
                </p>
                {message && (
                  <p className="notice" role="status">
                    {message}
                  </p>
                )}
              </section>
              <div className="or-divider">
                <span />
                or enter the details yourself
                <span />
              </div>
              <form
                onSubmit={calculate}
                ref={editor}
                className="workload-form"
                tabIndex={-1}
                inert={intakeBusy}
              >
                <div className="workload-title">
                  <div>
                    <h2>
                      Your workloads <span className="count-badge">{lines.length}</span>
                    </h2>
                    <p className="muted">One line for each job your models do.</p>
                  </div>
                  <span className="autosave">
                    <Check size={12} /> {hydrated ? 'Saved on this device' : 'Loading draft…'}
                  </span>
                </div>
                {notes && <p className="notice">{notes}</p>}
                {lines.map((line, i) => (
                  <WorkloadCard
                    key={line.id}
                    line={line}
                    index={i}
                    update={(patch) => update(line.id, patch)}
                    remove={() => setLines((ls) => ls.filter((l) => l.id !== line.id))}
                    removable={lines.length > 1}
                  />
                ))}
                <button
                  type="button"
                  className="add-workload"
                  disabled={lines.length >= 10}
                  onClick={() =>
                    setLines((ls) => [
                      ...ls,
                      {
                        ...exampleLines()[0],
                        id: crypto.randomUUID(),
                        name: `Workload ${ls.length + 1}`,
                        requests: 10000,
                        inputTokens: 1500,
                        outputTokens: 300,
                        repeatedPrefix: 0,
                      },
                    ])
                  }
                >
                  <Plus size={16} /> Add another workload <span>{lines.length}/10</span>
                </button>
                {error && (
                  <p className="error-message" role="alert">
                    {error}
                  </p>
                )}
                <div className="calculate-row">
                  <span>
                    <ShieldCheck size={15} /> No email needed to see your results
                  </span>
                  <button type="submit" className="button green calculate" disabled={intakeBusy}>
                    Find my savings <ArrowRight size={17} />
                  </button>
                </div>
              </form>
            </div>
            <aside className="workspace-aside">
              <div className="input-guide">
                <h2>What to pull from your usage dashboard</h2>
                <dl>
                  <dt>Requests per month</dt>
                  <dd>Count API calls. One chat can make several calls.</dd>
                  <dt>Tokens per request</dt>
                  <dd>
                    Divide monthly input and output tokens by the number of API calls. Keep the two
                    averages separate.
                  </dd>
                  <dt>Repeated input and batch eligibility</dt>
                  <dd>
                    Estimate how much of each prompt repeats exactly and how many requests can
                    finish later.
                  </dd>
                </dl>
                <button className="text-button" onClick={() => setModal('methodology')}>
                  Pricing sources and assumptions <ArrowUpRight size={14} />
                </button>
              </div>
            </aside>
          </div>
        )}
        <section className="providers-strip" aria-label="Supported providers">
          <span>Providers compared</span>
          <div>
            <b className="openai-logo">◉ OpenAI</b>
            <b>ANTHROPIC</b>
            <b className="google-logo">
              Google <span>Gemini</span>
            </b>
            <b className="mistral-logo">▟ mistral</b>
            <b className="deepseek-logo">deepseek</b>
            <b className="together-logo">
              together<span> ai</span>
            </b>
          </div>
        </section>
        <Footer />
      </main>
      {modal && (
        <ModalFrame
          title={
            modal === 'methodology'
              ? 'Behind every number'
              : modal === 'how'
                ? 'From workload to a smaller bill'
                : modal === 'reports'
                  ? 'Your saved reports'
                  : intent === 'alerts'
                    ? 'Price alert signup'
                    : intent === 'call'
                      ? 'Request a call'
                      : 'Email your report'
          }
          close={() => setModal(null)}
        >
          {modal === 'methodology' ? (
            <Methodology />
          ) : modal === 'how' ? (
            <div className="prose">
              <p>
                <b>01 — Describe your stack.</b> Add up to ten workloads manually, or use AI to
                draft up to five. Review every estimate before calculating.
              </p>
              <p>
                <b>02 — Get a deterministic comparison.</b> We compare eligible models, then explore
                routing, caching, and batch pricing. Each dollar appears once in the breakdown.
              </p>
              <p>
                <b>03 — Make a plan.</b> Test model quality on your own data. Download a report, or
                create a public link and optionally email it to yourself.
              </p>
              <p>
                No login, no email gate. Your form stays on this device until you explicitly create
                a public report or use AI intake.
              </p>
            </div>
          ) : modal === 'reports' ? (
            <div className="saved-list">
              {saved.length ? (
                saved.map((s) => (
                  <a key={s.id} href={s.url}>
                    <span>
                      <FileText size={20} />
                      <span>
                        <b>{money(s.savings)}/mo potential savings</b>
                        <small>{new Date(s.created).toLocaleDateString()} · Public report</small>
                      </span>
                    </span>
                    <ArrowUpRight size={18} />
                  </a>
                ))
              ) : (
                <div className="empty-state">
                  <FileText size={35} />
                  <h3>No saved reports yet</h3>
                  <p>
                    Calculate savings, then create a share link.
                    <br />
                    Your reports will appear here on this device.
                  </p>
                </div>
              )}
            </div>
          ) : (
            share && <LeadForm reportId={share.id} intent={intent} />
          )}
        </ModalFrame>
      )}
    </div>
  );
}
