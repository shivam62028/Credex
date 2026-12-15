'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  ExternalLink,
  FileText,
  LoaderCircle,
  LockKeyhole,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Zap,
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
      setMessage('Draft extracted. Review the highlighted estimates, then calculate your savings.');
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
    const parsed = reportInputSchema.safeParse({ lines });
    if (!parsed.success) {
      setError(parsed.error.issues.map((i) => i.message).join(' '));
      return;
    }
    setReport(calculateReport(parsed.data.lines));
    setShare(null);
    setTimeout(() => results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
  }
  async function createShare() {
    if (share) return share;
    setSharing(true);
    setError('');
    try {
      const data = await post('/api/reports', { lines });
      const link = { id: String(data.id), url: String(data.url) };
      setShare(link);
      const history = [
        { ...link, savings: report?.savings ?? 0, created: new Date().toISOString() },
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
          <span>Workspace</span>
          <ChevronRight size={12} />
          <span>LLM cost optimizer</span>
          <span className="live-pill">
            <span /> Pricing checked {PRICE_CHECKED}
          </span>
        </div>
        {!report && (
          <section className="hero">
            <div>
              <div className="eyebrow">
                <span className="mini-line" /> YOUR NEXT COST CUT STARTS HERE
              </div>
              <h1>
                Big ideas.
                <br />
                <span>Smaller AI bills.</span>
                <span className="title-spark">✳</span>
              </h1>
              <p>
                Find the right models for your workload.
                <br className="desktop-break" /> Keep the quality. Cut the unnecessary spend.
              </p>
              <div className="hero-points">
                <span>
                  <Check size={14} /> Free to use
                </span>
                <span>
                  <Check size={14} /> No login
                </span>
                <span>
                  <Check size={14} /> Transparent math
                </span>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-orbit" />
              <div className="art-label">
                <TrendingDown size={17} /> EFFICIENCY, UNLOCKED
              </div>
              <div className="art-bars">
                <div style={{ height: '92%' }} />
                <div style={{ height: '75%' }} />
                <div style={{ height: '59%' }} />
                <div style={{ height: '43%' }} />
                <div style={{ height: '29%' }} />
                <div style={{ height: '19%' }} />
              </div>
              <div className="art-bottom">
                <span>YOUR LLM SPEND</span>
                <span>MORE ROOM TO BUILD ↗</span>
              </div>
              <div className="art-badge">
                <Zap size={24} fill="currentColor" />
              </div>
            </div>
          </section>
        )}
        {report ? (
          <div ref={results} className="results-anchor">
            <div className="section-heading">
              <div>
                <div className="eyebrow">YOUR OPTIMIZATION REPORT</div>
                <h1 className="report-title">A better way to spend.</h1>
                <p className="muted">
                  {report.results.length} workloads. Six providers. Every dollar accounted for.
                </p>
              </div>
              <button
                className="button secondary"
                onClick={() => {
                  setReport(null);
                  setError('');
                  setMessage('');
                }}
              >
                Edit workloads <ArrowUpRight size={15} />
              </button>
            </div>
            <ReportView report={report} onShare={shareReport} onLead={openLead} sharing={sharing} />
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
              <form onSubmit={calculate} ref={editor} className="workload-form">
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
                  <button type="submit" className="button green calculate">
                    Find my savings <ArrowRight size={17} />
                  </button>
                </div>
              </form>
            </div>
            <aside className="workspace-aside">
              <div className="promise-card">
                <div className="promise-top">
                  <span className="outline-icon">
                    <TrendingDown size={20} />
                  </span>
                  <span>
                    LESS OVERHEAD.
                    <br />
                    MORE HEADROOM.
                  </span>
                </div>
                <h2>
                  Your smartest
                  <br />
                  model choice
                  <br />
                  starts here.
                </h2>
                <p>
                  A practical plan for your workload.
                  <br />
                  Not another generic pricing table.
                </p>
                <div className="promise-chart" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className="promise-bottom">
                  <span>BUILT FOR YOUR STACK</span>
                  <ArrowUpRight size={20} />
                </div>
              </div>
              <div className="aside-section">
                <h3>Five ways to find headroom</h3>
                {[
                  ['01', 'Right-size your models', 'Match capability to the actual task.'],
                  ['02', 'Route the easy requests', 'Keep your best model for the hard stuff.'],
                  ['03', 'Cache repeated context', 'Stop paying full price for the same input.'],
                  ['04', 'Batch what can wait', 'Turn flexible timing into savings.'],
                  ['05', 'Commit when it makes sense', 'Explore a separate 20% discount scenario.'],
                ].map(([n, title, text]) => (
                  <div className="lever-mini" key={n}>
                    <span>{n}</span>
                    <div>
                      <h4>{title}</h4>
                      <p>{text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="trust-note">
                <ShieldCheck size={18} />
                <p>
                  <strong>The math is an open book.</strong>
                  <br />
                  Published prices. Explicit assumptions. No invented quality guarantees.
                  <button onClick={() => setModal('methodology')}>
                    See our methodology <ArrowUpRight size={12} />
                  </button>
                </p>
              </div>
            </aside>
          </div>
        )}
        <section className="providers-strip" aria-label="Supported providers">
          <span>
            ONE WORKLOAD.
            <br />A WIDER VIEW.
          </span>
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
                    ? 'Stay in the loop'
                    : intent === 'call'
                      ? 'Explore your next step'
                      : 'Keep your report close'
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
                  <h3>A fresh start.</h3>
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
