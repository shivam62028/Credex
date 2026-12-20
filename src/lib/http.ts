import { createHash } from 'node:crypto';
import { ZodError } from 'zod';
import { reserveCounter } from './db';
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function appUrl() {
  const vercelDomain = process.env.VERCEL && process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const value =
    process.env.APP_URL ||
    (vercelDomain && `https://${vercelDomain}`) ||
    (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000');
  if (!value) throw new HttpError(503, 'Set APP_URL before publishing reports.');
  const url = new URL(value);
  if (
    process.env.NODE_ENV === 'production' &&
    url.protocol !== 'https:' &&
    process.env.ALLOW_LOCAL_DB !== 'true'
  )
    throw new HttpError(503, 'APP_URL must use HTTPS in production.');
  return url.origin;
}
export async function readJson(request: Request, maxBytes = 16000) {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new HttpError(415, 'Send JSON content.');
  const origin = request.headers.get('origin');
  if (origin && origin !== appUrl())
    throw new HttpError(403, 'This request must come from the app.');
  if (Number(request.headers.get('content-length') || 0) > maxBytes)
    throw new HttpError(413, 'Request is too large.');
  if (!request.body) throw new HttpError(400, 'Request body is required.');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, 'Request is too large.');
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
  } catch {
    throw new HttpError(400, 'Invalid JSON.');
  }
}
export async function rateLimit(request: Request, scope: string, limit: number) {
  let ip = 'local';
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_LOCAL_DB !== 'true') {
    if (!process.env.VERCEL && process.env.TRUST_PROXY !== 'true')
      throw new HttpError(503, 'Configure a trusted IP proxy before enabling public endpoints.');
    ip = request.headers.get('x-real-ip') || '';
    if (!ip) throw new HttpError(503, 'A verified client IP is required.');
  }
  const hash = createHash('sha256').update(ip).digest('hex').slice(0, 32);
  const hour = new Date().toISOString().slice(0, 13);
  if (!(await reserveCounter(`${scope}:${hash}:${hour}`, limit)))
    throw new HttpError(429, 'Too many requests. Please try again next hour.');
}
export function apiError(error: unknown) {
  if (error instanceof ZodError)
    return Response.json(
      { error: error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') },
      { status: 400 },
    );
  if (error instanceof HttpError)
    return Response.json(
      { error: error.message },
      {
        status: error.status,
        headers: error.status === 429 ? { 'Retry-After': '3600' } : undefined,
      },
    );
  console.error(
    'Server operation failed:',
    error instanceof Error ? error.message : 'Unknown error',
  );
  return Response.json(
    { error: 'The service is temporarily unavailable. Your manual calculator still works.' },
    { status: 503 },
  );
}
