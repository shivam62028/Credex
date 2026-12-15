import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('manual calculation, persistent form, saved public report and mobile layout', async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Big ideas/ })).toBeVisible();
  await page.getByLabel('Requests / month').first().fill('90000');
  await page.reload();
  await expect(page.getByLabel('Requests / month').first()).toHaveValue('90000');
  await page.screenshot({ path: 'docs/screenshots/01-workload-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await expect(page.getByRole('heading', { name: 'A better way to spend.' })).toBeVisible();
  await expect(page.getByText('ANNUAL POTENTIAL SAVINGS')).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/02-results-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Create / copy public link' }).click();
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
test('AI can fail gracefully and calculations remain available', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Try an example' }).click();
  await page.getByRole('button', { name: 'Build my workload' }).click();
  await expect(page.getByRole('status')).toContainText('AI intake is not configured');
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await expect(page.getByRole('heading', { name: 'A better way to spend.' })).toBeVisible();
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
  await page.getByRole('button', { name: 'Build my workload' }).click();
  await expect(page.getByText('Draft extracted.', { exact: false })).toBeVisible();
  await expect(page.getByText('Estimated', { exact: true })).toHaveCount(3);
  await expect(page.getByText('ANNUAL POTENTIAL SAVINGS')).toHaveCount(0);
  await page.getByRole('button', { name: 'Find my savings' }).click();
  await expect(page.getByText('Your stack is already running lean.')).toBeVisible();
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
