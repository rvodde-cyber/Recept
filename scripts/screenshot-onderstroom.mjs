/**
 * Onderstroom @ 360 — A1 (kantlijn) en A4 (app), zonder zichtbare sectiekop.
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };

async function startCold(page, episodeCardIndex) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.fill('#pname', 'Testteam');
  await page.locator('.landing-ep-card').nth(episodeCardIndex).click();
  await page.getByRole('button', { name: /Overslaan/i }).click({ timeout: 30_000 });
  await page.getByRole('button', { name: /^Verder$/i }).first().click({ timeout: 15_000 });
  const briefingStart = page.getByRole('button', { name: /Start de scène/i });
  if (await briefingStart.isVisible().catch(() => false)) await briefingStart.click();
  const naarScène = page.getByRole('button', { name: /Naar de scène/i });
  if (await naarScène.isVisible().catch(() => false)) await naarScène.click();
  await page.waitForSelector('.cold-scene-shell', { timeout: 60_000 });
}

async function advanceScene(page) {
  const sneller = page.getByRole('button', { name: /Sneller/i });
  if (await sneller.isVisible().catch(() => false)) {
    await sneller.click();
    return;
  }
  const volgende = page.getByRole('button', { name: /Volgende regel in de scène/i });
  if (await volgende.isVisible().catch(() => false)) {
    await volgende.click();
    return;
  }
  await page.getByRole('button', { name: /^Verder$/i }).click({ timeout: 2000 }).catch(() => undefined);
}

async function untilVisible(page, selector, max = 140) {
  for (let i = 0; i < max; i++) {
    if (await page.locator(selector).isVisible().catch(() => false)) return;
    await advanceScene(page);
    await page.waitForTimeout(80);
  }
  await page.waitForSelector(selector, { timeout: 20_000 });
}

export async function captureOnderstroomScreens(chromium) {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });

  for (const [file, cardIndex, selector] of [
    ['17-onderstroom-a1-360', 0, '.onderstroom-kantlijn'],
    ['18-onderstroom-a4-360', 3, '.onderstroom-app-tekst'],
  ]) {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await startCold(page, cardIndex);
    await untilVisible(page, '.cold-onder-tafel');
    await untilVisible(page, selector);
    const kop = page.locator('.cold-onder-tafel-kop');
    if (await kop.count()) throw new Error('Zichtbare onderstroom-kop nog aanwezig');
    await page.screenshot({ path: join(shotDir, `${file}.png`), fullPage: true });
    await context.close();
    await browser.close();
  }
}