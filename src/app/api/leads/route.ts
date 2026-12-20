import { randomUUID } from 'node:crypto';
import { leadSchema } from '@/lib/schema';
import { readJson, rateLimit, apiError, HttpError, appUrl } from '@/lib/http';
import { query, reserveCounter } from '@/lib/db';
import { getReport } from '@/lib/reports';
import { money } from '@/lib/engine';
import nodemailer from 'nodemailer';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  try {
    const lead = leadSchema.parse(await readJson(request, 4000));
    if (lead.website) throw new HttpError(400, 'Please leave the website field empty.');
    await rateLimit(request, 'leads', 5);
    const report = await getReport(lead.reportId);
    if (!report) throw new HttpError(404, 'Report not found. Create a new public report first.');
    const gmail = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
    if (!gmail && (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM))
      throw new HttpError(
        503,
        'Email delivery is not configured yet. You can still copy or download your report.',
      );
    const email = lead.email.trim().toLowerCase();
    const rows = await query(
      'INSERT INTO leads (id,report_id,email,company,role,spend_band,intent,created_at,email_status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (report_id,email,intent) DO UPDATE SET email=leads.email RETURNING id,email_status',
      [
        randomUUID(),
        lead.reportId,
        email,
        lead.company,
        lead.role,
        lead.spendBand,
        lead.intent,
        new Date().toISOString(),
        'pending',
      ],
    );
    const id = String(rows[0].id);
    if (rows[0].email_status === 'sent')
      return Response.json({ message: 'This report has already been emailed to you.' });
    if (!(await reserveCounter(`emails:${new Date().toISOString().slice(0, 10)}`, 100)))
      throw new HttpError(
        429,
        'Daily email limit reached. Your request is saved; copy your report link for now.',
      );
    const url = `${appUrl()}/report/${lead.reportId}`;
    const booking = process.env.METERLINE_BOOKING_URL;
    const extra =
      lead.intent === 'call'
        ? `\nYou requested a Meterline conversation. ${booking ? `Choose a time: ${booking}` : 'This is an assignment demo; a live sales calendar is not connected.'}`
        : lead.intent === 'alerts'
          ? '\nYour interest in price alerts is saved. Automatic price monitoring is not enabled in this MVP.'
          : '';
    const subject = `Your Meterline report: ${money(report.savings)}/month potential savings`;
    const text = `Your LLM cost report is ready.\n\nCurrent: ${money(report.current)}/month\nOptimized: ${money(report.optimized)}/month\nAnnual potential savings: ${money(report.annualSavings)}\n\nView your public report: ${url}\n\nEstimates are scenarios, not guarantees. Validate model quality before switching.${extra}\n\nMeterline is a fictional company used for this assignment. You requested this email; no marketing subscription was added.`;
    const response = gmail
      ? await nodemailer
          .createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
            connectionTimeout: 10000,
            socketTimeout: 15000,
          })
          .sendMail({
            from: { name: 'Meterline', address: process.env.GMAIL_USER! },
            to: email,
            subject,
            text,
            messageId: `<report-${id}@meterline.local>`,
          })
          .then((result) => ({ ok: result.accepted.length > 0 }))
          .catch((error: { code?: string; responseCode?: number; command?: string }) => {
            console.error('Gmail delivery failed', {
              code: error.code,
              responseCode: error.responseCode,
              command: error.command,
            });
            return null;
          })
      : await fetch('https://api.resend.com/emails', {
          method: 'POST',
          signal: AbortSignal.timeout(10000),
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': `report-${id}`,
          },
          body: JSON.stringify({
            from: process.env.EMAIL_FROM,
            to: [email],
            subject,
            text,
          }),
        }).catch(() => null);
    if (!response?.ok) {
      await query('UPDATE leads SET email_status=$1 WHERE id=$2', ['failed', id]);
      throw new HttpError(
        502,
        'Your request is saved, but email delivery failed. Please retry or copy the report link.',
      );
    }
    await query('UPDATE leads SET email_status=$1 WHERE id=$2', ['sent', id]);
    return Response.json({
      message:
        lead.intent === 'call' && !booking
          ? 'Report emailed. This demo has no connected sales calendar.'
          : 'Report emailed. Check your inbox.',
    });
  } catch (error) {
    return apiError(error);
  }
}
