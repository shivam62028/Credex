import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { beforeAll, afterEach, describe, it, expect, vi } from 'vitest';
import { POST as submitLead } from '../src/app/api/leads/route';
import { POST as intake } from '../src/app/api/intake/route';
import { saveReport } from '../src/lib/reports';
import { query } from '../src/lib/db';
import { exampleLines } from '../src/lib/schema';
import nodemailer from 'nodemailer';

beforeAll(() => {
  vi.stubEnv('DATABASE_URL', '');
  vi.stubEnv('DATA_DIR', mkdtempSync(path.join(tmpdir(), 'meterline-endpoints-')));
  vi.stubEnv('APP_URL', 'http://localhost:3000');
});
afterEach(() => vi.unstubAllGlobals());

function request(endpoint: string, body: unknown) {
  return new Request(`http://localhost:3000/api/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3000' },
    body: JSON.stringify(body),
  });
}

describe('connected endpoint behavior with provider HTTP mocked', () => {
  it('sends through Gmail to a recipient other than the sender', async () => {
    vi.stubEnv('GMAIL_USER', 'sender@gmail.com');
    vi.stubEnv('GMAIL_APP_PASSWORD', 'test-only');
    const sendMail = vi.fn().mockResolvedValue({ accepted: ['reviewer@example.com'] });
    const transport = vi
      .spyOn(nodemailer, 'createTransport')
      .mockReturnValue({ sendMail } as unknown as ReturnType<typeof nodemailer.createTransport>);
    try {
      const { id } = await saveReport(exampleLines());
      const result = await submitLead(
        request('leads', {
          reportId: id,
          email: 'reviewer@example.com',
          intent: 'report',
          consent: true,
        }),
      );
      expect(result.status).toBe(200);
      expect(sendMail.mock.calls[0][0].to).toBe('reviewer@example.com');
      expect(sendMail.mock.calls[0][0].from.address).toBe('sender@gmail.com');
    } finally {
      transport.mockRestore();
      vi.stubEnv('GMAIL_USER', '');
      vi.stubEnv('GMAIL_APP_PASSWORD', '');
    }
  });
  it('stores a private lead and uses one idempotent email for repeated submissions', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-only-not-a-real-key');
    vi.stubEnv('EMAIL_FROM', 'Reports <reports@example.com>');
    const email = vi.fn().mockResolvedValue(Response.json({ id: 'mock-email' }));
    vi.stubGlobal('fetch', email);
    const { id } = await saveReport(exampleLines());
    const body = {
      reportId: id,
      email: 'dev@example.com',
      company: 'Private Company',
      intent: 'report',
      consent: true,
    };
    expect((await submitLead(request('leads', body))).status).toBe(200);
    expect((await submitLead(request('leads', body))).status).toBe(200);
    expect(email).toHaveBeenCalledTimes(1);
    const options = email.mock.calls[0][1];
    expect(options.headers['Idempotency-Key']).toMatch(/^report-/);
    expect(JSON.parse(options.body).text).toContain(`/report/${id}`);
    const rows = await query('SELECT company,email_status FROM leads WHERE report_id=$1', [id]);
    expect(rows).toEqual([{ company: 'Private Company', email_status: 'sent' }]);
  });

  it('reports provider failure honestly and reuses the same delivery key on retry', async () => {
    const email = vi
      .fn()
      .mockResolvedValueOnce(new Response('unavailable', { status: 503 }))
      .mockResolvedValueOnce(Response.json({ id: 'mock-retry' }));
    vi.stubGlobal('fetch', email);
    const { id } = await saveReport(exampleLines());
    const body = { reportId: id, email: 'retry@example.com', intent: 'report', consent: true };
    const failed = await submitLead(request('leads', body));
    expect(failed.status).toBe(502);
    expect((await failed.json()).error).toContain('delivery failed');
    expect((await submitLead(request('leads', body))).status).toBe(200);
    expect(email.mock.calls[0][1].headers['Idempotency-Key']).toBe(
      email.mock.calls[1][1].headers['Idempotency-Key'],
    );
  });

  it('never contacts a paid provider when the daily AI allowance is zero', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'test-only-not-a-real-key');
    vi.stubEnv('AI_DAILY_CALL_LIMIT', '0');
    const provider = vi.fn();
    vi.stubGlobal('fetch', provider);
    const response = await intake(
      request('intake', {
        description: 'A support assistant processing ten thousand requests per month.',
      }),
    );
    expect(response.status).toBe(429);
    expect(provider).not.toHaveBeenCalled();
    expect((await response.json()).error).toContain('manual form');
  });
});
