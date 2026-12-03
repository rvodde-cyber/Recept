/**
 * A4 tussenkaart @ 360 — teasers + tafelvelden + ronde-klaar.
 * Vereist: npm run preview, ?docent=1 voor fase-springen.
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };

export async function captureTussenA4(chromium, seededState) {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.addInitScript((state) => {
    localStorage.setItem('recept-game-v5', JSON.stringify(state));
  }, seededState);
  await page.goto(`${BASE}?docent=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.tussen-ronde-klaar', { timeout: 15_000 });
  await page.waitForSelector('text=In ronde 2 komt er een bericht binnen in de app.', { timeout: 5000 });
  await page.screenshot({ path: join(shotDir, '12-tussen-a4-360.png'), fullPage: true });
  await context.close();
  await browser.close();
}