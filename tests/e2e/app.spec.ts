import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('monthly usage import fills token averages and can be calculated', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Import CSV').setInputFiles({
    name: 'usage.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'model,requests,input_tokens,output_tokens\ngpt-6.3-astra,10000,15000000,3000000',
    ),
  });
  await expect(page.getByLabel('Requests / month')).toHaveValue('10000');
  await expect(page.getByLabel('Avg. input tokens')).toHaveValue('1500');
  await expect(page.getByText('Monthly input:')).toContainText('15,000,000 tokens');
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await expect(page.getByRole('heading', { name: 'Your cost estimate' })).toBeVisible();
});
test('manual calculation, persistent form, saved public report and mobile layout', async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Estimate your LLM costs/ })).toBeVisible();
  await page.getByLabel('Requests / month').first().fill('90000');
  await page.reload();
  await expect(page.getByLabel('Requests / month').first()).toHaveValue('90000');
  await page.screenshot({ path: 'docs/screenshots/01-workload-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await expect(page.getByRole('heading', { name: 'Your cost estimate' })).toBeVisible();
  await expect(page.getByText('ANNUAL POTENTIAL SAVINGS')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download JSON' }).click();
  expect((await download).suggestedFilename()).toBe('meterline-report.json');
  await page.screenshot({ path: 'docs/screenshots/02-results-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Copy public link' }).click();
  await expect(page.getByRole('link', { name: 'Open report' })).toBeVisible();
  const url = await page.getByRole('link', { name: 'Open report' }).getAttribute('href');
  await page.goto(url!);
  await expect(page.getByText('PUBLIC REPORT', { exact: true })).toBeVisible();
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    /opengraph-image/,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  const imageUrl = await page.locator('meta[property="og:image"]').getAttribute('content');
  const image = await page.request.get(imageUrl!);
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toContain('image/png');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({ path: 'docs/screenshots/03-report-mobile.png', fullPage: true });
  expect(pageErrors).toEqual([]);
});
test('email form handles missing delivery configuration and keeps the public report accessible', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await page.getByRole('button', { name: 'Email my report', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Email your report' });
  await dialog.getByLabel('Email address').fill('reader@example.com');
  await dialog.getByRole('checkbox').check();
  await dialog.getByRole('button', { name: 'Send my report' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Email delivery is not configured');
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: 'Copy public link' }).click();
  await expect(page.getByRole('link', { name: 'Open report' })).toBeVisible();
});
test('AI can fail gracefully and calculations remain available', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try an example' }).click();
  await page.getByRole('button', { name: 'Draft with AI' }).click();
  await expect(page.getByRole('status')).toContainText('AI intake is not configured');
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await expect(page.getByRole('heading', { name: 'Your cost estimate' })).toBeVisible();
});
test('AI draft is reviewed before any report is calculated', async ({ page }) => {
  await page.route('**/api/intake', async (route) =>
    route.fulfill({
      json: {
        lines: [
          {
            id: 'test',
            name: 'Draft classification',
            modelId: 'gpt-6-luna',
            requests: 10000,
            inputTokens: 600,
            outputTokens: 80,
            task: 'extraction',
            quality: 'economy',
            repeatedPrefix: 0,
            batchShare: 0,
            cacheEnabled: false,
            batchEnabled: false,
            inferred: ['requests', 'inputTokens', 'outputTokens'],
          },
        ],
        notes: 'Please check inferred volumes.',
      },
    }),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Try an example' }).click();
  await page.getByRole('button', { name: 'Draft with AI' }).click();
  await expect(page.getByText('Draft ready.', { exact: false })).toBeVisible();
  await expect(page.getByText('Estimated', { exact: true })).toHaveCount(3);
  await expect(page.getByText('ANNUAL POTENTIAL SAVINGS')).toHaveCount(0);
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await expect(page.getByText('Estimated savings are under $50 a month')).toBeVisible();
});
test('editor and results have no serious accessibility violations', async ({ page }) => {
  await page.goto('/');
  expect(
    (
      await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    ).violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
    })),
  ).toEqual([]);
  await page.getByRole('button', { name: 'Find my savings' }).click();
  expect(
    (
      await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    ).violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
    })),
  ).toEqual([]);
});
