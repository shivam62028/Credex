import { afterEach, describe, it, expect, vi } from 'vitest';
import { appUrl, readJson } from '../src/lib/http';
afterEach(() => vi.unstubAllEnvs());
describe('request boundaries', () => {
  it('uses the stable Vercel production domain unless APP_URL is explicitly set', () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'meterline.vercel.app');
    vi.stubEnv('APP_URL', '');
    expect(appUrl()).toBe('https://meterline.vercel.app');
    vi.stubEnv('APP_URL', 'https://meterline.example/');
    expect(appUrl()).toBe('https://meterline.example');
  });
  it('rejects cross-origin writes and invalid content types', async () => {
    vi.stubEnv('APP_URL', 'https://meterline.example');
    await expect(
      readJson(
        new Request('https://meterline.example/api/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
          body: '{}',
        }),
      ),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      readJson(new Request('https://meterline.example/api/intake', { method: 'POST', body: '{}' })),
    ).rejects.toMatchObject({ status: 415 });
  });
  it('limits streamed bodies even without a content-length header', async () => {
    await expect(
      readJson(
        new Request('http://localhost:3000/api/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: 'x'.repeat(1000) }),
        }),
        100,
      ),
    ).rejects.toMatchObject({ status: 413 });
  });
  it('reports malformed JSON without leaking server errors', async () => {
    await expect(
      readJson(
        new Request('http://localhost:3000/api/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{oops',
        }),
      ),
    ).rejects.toMatchObject({ status: 400 });
  });
});
