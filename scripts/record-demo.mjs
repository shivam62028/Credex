import { chromium } from '@playwright/test';
import { mkdir, rename } from 'node:fs/promises';

// Run against the local app. This records real interactions, with no API keys
// or fake successful provider responses. The AI-off state is shown honestly.
await mkdir('docs/demo', { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  recordVideo: { dir: 'docs/demo', size: { width: 1280, height: 900 } },
});
const page = await context.newPage();
const pause = (ms = 1800) => page.waitForTimeout(ms);
await page.goto('http://localhost:3000');
await pause(2500);
await page.getByRole('button', { name: 'Try an example' }).click();
await pause();
await page.getByRole('button', { name: 'Build my workload' }).click();
await page.getByRole('status').waitFor();
await pause(2500);
await page.getByLabel('Requests / month').first().scrollIntoViewIfNeeded();
await pause();
await page.getByLabel('Requests / month').first().fill('90000');
await pause(1000);
await page.getByRole('button', { name: 'Find my savings' }).click();
await pause(2500);
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
await pause(2500);
await page.getByText('Where the savings come from').scrollIntoViewIfNeeded();
await pause(2500);
await page.getByRole('heading', { name: 'Top three full-model options' }).scrollIntoViewIfNeeded();
await pause(2500);
await page.getByRole('button', { name: 'Create / copy public link' }).click();
const link = page.getByRole('link', { name: 'Open report' });
await link.waitFor();
await pause();
await page.goto(await link.getAttribute('href'));
await pause(3000);
const card = await page.locator('meta[property="og:image"]').getAttribute('content');
await page.goto(card);
await pause(3500);
const video = page.video();
await context.close();
await browser.close();
await rename(await video.path(), 'docs/demo/meterline-demo.webm');
console.log('Recorded docs/demo/meterline-demo.webm');
