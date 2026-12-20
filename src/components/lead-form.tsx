'use client';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, LoaderCircle } from 'lucide-react';
import { post, type Intent } from '@/lib/client';
export function LeadForm({ reportId, intent }: { reportId: string; intent: Intent }) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [success, setSuccess] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      const result = await post('/api/leads', {
        reportId,
        intent,
        email: String(form.get('email')),
        company: String(form.get('company') || ''),
        role: String(form.get('role') || ''),
        spendBand: String(form.get('spendBand') || ''),
        website: String(form.get('website') || ''),
        consent: form.get('consent') === 'on',
      });
      setSuccess(true);
      setMessage(result.message);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Email could not be delivered.');
    } finally {
      setBusy(false);
    }
  }
  if (success)
    return (
      <div className="empty-state">
        <Check size={35} />
        <h3>Email request complete</h3>
        <p role="status">{message}</p>
      </div>
    );
  return (
    <form className="lead-form" onSubmit={submit}>
      <p className="muted">
        {intent === 'call'
          ? 'Request a conversation and receive a copy of your report. Booking depends on calendar availability.'
          : intent === 'alerts'
            ? 'Receive your report and register interest in price alerts. Automatic price monitoring is not enabled yet.'
            : 'We’ll send a link to your report. The public page shows workload details. Your contact information stays private.'}
      </p>
      <label>
        Email address
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="you@company.com"
        />
      </label>
      <div className="field-grid two">
        <label>
          Company <span className="optional">optional</span>
          <input name="company" autoComplete="organization" maxLength={100} />
        </label>
        <label>
          Role <span className="optional">optional</span>
          <input name="role" autoComplete="organization-title" maxLength={100} />
        </label>
      </div>
      <label>
        Monthly LLM spend <span className="optional">optional</span>
        <select name="spendBand" defaultValue="">
          <option value="">Select a range</option>
          <option value="under-100">Under $100</option>
          <option value="100-1000">$100–$1,000</option>
          <option value="1000-10000">$1,000–$10,000</option>
          <option value="10000+">$10,000+</option>
        </select>
      </label>
      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" required />I agree to store my details and receive
        this report
        {intent === 'call'
          ? ' and a requested call follow-up'
          : intent === 'alerts'
            ? ' and future price alerts when available'
            : ''}
        . No unrelated marketing.
      </label>
      {message && (
        <p className="error-message" role="alert">
          {message}
        </p>
      )}
      <button className="button green" disabled={busy}>
        {busy ? <LoaderCircle size={16} className="spin" /> : <ArrowRight size={16} />}{' '}
        {busy ? 'Sending…' : 'Send my report'}
      </button>
    </form>
  );
}
