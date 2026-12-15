import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: { baseURL: 'http://localhost:3000', trace: 'retain-on-failure' },
  webServer: {
    command: process.env.E2E_PRODUCTION ? 'npm run start' : 'npm run dev',
    env: process.env.E2E_PRODUCTION
      ? { ALLOW_LOCAL_DB: 'true', APP_URL: 'http://localhost:3000' }
      : {},
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
