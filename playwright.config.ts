import { defineConfig, devices } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const port = 3100;
const appUrl = `http://localhost:${port}`;
const command = process.env.E2E_PRODUCTION ? 'start' : 'dev';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: { baseURL: appUrl, trace: 'retain-on-failure' },
  webServer: {
    command: `node node_modules/next/dist/bin/next ${command} --hostname localhost --port ${port}`,
    env: {
      ALLOW_LOCAL_DB: 'true',
      APP_URL: appUrl,
      DATA_DIR: mkdtempSync(join(tmpdir(), 'meterline-browser-')),
      DATABASE_URL: '',
      OPENAI_API_KEY: '',
      RESEND_API_KEY: '',
    },
    url: appUrl,
    reuseExistingServer: false,
    timeout: 120000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
