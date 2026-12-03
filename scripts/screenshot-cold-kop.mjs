/**
 * Cold open @ 360 — kop Achter de schermen + eerste onderstroom.
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };

export async function captureColdKop(chromium) {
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
  await page.getByRole('button', { name: /Overslaan/i }).click({ timeout: 30_000 });
  await page.getByRole('button', { name: /^Verder$/i }).first().click({ timeout: 15_000 });
  const briefingStart = page.getByRole('button', { name: /Start de scène/i });
  if (await briefingStart.isVisible().catch(() => false)) await briefingStart.click();
  const naarScène = page.getByRole('button', { name: /Naar de scène/i });
  if (await naarScène.isVisible().catch(() => false)) await naarScène.click();
  await page.waitForSelector('.cold-scene-shell', { timeout: 60_000 });
  const advanceScene = async () => {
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
    const verder = page.getByRole('button', { name: /^Verder$/i });
    await verder.click({ timeout: 2000 }).catch(() => undefined);
  };
  for (let i = 0; i < 120; i++) {
    if (await page.locator('.cold-onder-tafel').isVisible().catch(() => false)) break;
    await advanceScene();
    await page.waitForTimeout(80);
  }
  await page.waitForSelector('.cold-onder-tafel', { timeout: 20_000 });
  await page.screenshot({ path: join(shotDir, '11-cold-achter-schermen-360.png'), fullPage: true });
  await context.close();
  await browser.close();
}