/**
 * A1 onderzoek + besluit @ 360×740 — compact instrument.
 * Vereist: npm run preview (localhost:4173)
 * Start: node scripts/.meting-pkg/run-screenshots.mjs
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };

async function skipColdIntro(page) {
  await page.getByRole('button', { name: 'Verder' }).click();
  const briefingStart = page.getByRole('button', { name: /Start de scène/i });
  if (await briefingStart.count()) {
    await briefingStart.click();
  }
  const naarScene = page.getByRole('button', { name: 'Naar de scène' });
  await naarScene.waitFor({ state: 'visible', timeout: 60_000 });
  await naarScene.click();
  const stop = page.getByRole('button', { name: 'Stop' });
  await stop.waitFor({ state: 'visible', timeout: 60_000 });
  await stop.click();
}

export async function runA1Screenshots(chromium) {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.fill('#pname', 'Testteam');
  await page.locator('.landing-ep-card').first().click();
  await page.waitForSelector('.episode-trailer__title-mark, .episode-trailer__media img', {
    timeout: 60_000,
  });
  await page.click('.episode-trailer__skip');
  await skipColdIntro(page);
  await page.waitForSelector('.instrument-mobile-slot .instrument--kasboek', { timeout: 60_000 });
  await page.screenshot({ path: join(shotDir, '06-a1-onderzoek-compact-360.png'), fullPage: true });
  await page.locator('.tiles--onderzoek button').first().click();
  await page.locator('.opts .opt').first().click();
  await page.getByRole('button', { name: 'Naar beslissen' }).click();
  await page.waitForSelector('.cardt', { timeout: 60_000 });
  await page.waitForSelector('.hbud--interventie', { timeout: 30_000 });
  await page.screenshot({ path: join(shotDir, '07-a1-besluit-compact-360.png'), fullPage: true });
  await context.close();
  await browser.close();
  console.log(
    'Screenshots:',
    join(shotDir, '06-a1-onderzoek-compact-360.png'),
    join(shotDir, '07-a1-besluit-compact-360.png'),
  );
}