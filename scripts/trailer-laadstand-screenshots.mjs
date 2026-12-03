/**
 * Poster-laadstand (vertraagd eerste trailerbeeld) + eerste frame.
 * Vereist: npm run preview
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };
const BEELD_VERTRAGING_MS = 3000;

export async function captureTrailerLaadstand(chromium) {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();

  const eersteShot = /\/beelden\/I1\.(webp|jpg|jpeg)(\?|$)/i;
  await page.route('**/*', async (route) => {
    const req = route.request();
    if (req.resourceType() === 'image' && eersteShot.test(req.url())) {
      await new Promise((r) => setTimeout(r, BEELD_VERTRAGING_MS));
    }
    await route.continue();
  });

  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.fill('#pname', 'Testteam');
  await page.locator('.landing-ep-card').first().click();
  await page.waitForSelector('.episode-trailer__title-mark', { timeout: 60_000 });

  const posterOk = await page.evaluate(() => {
    const skip = document.querySelector('.episode-trailer__skip');
    const title = document.querySelector('.episode-trailer__title-mark');
  const img = document.querySelector('.episode-trailer__media img');
    return Boolean(skip && title && (!img || img.naturalWidth === 0));
  });

  await page.screenshot({ path: join(shotDir, '02-trailer-laadstand.png'), fullPage: true });

  await page.waitForFunction(
    () => {
      const img = document.querySelector('.episode-trailer__media img');
      return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
    },
    { timeout: 30_000 },
  );
  await page.screenshot({ path: join(shotDir, '02b-trailer-eerste-beeld.png'), fullPage: true });

  await context.close();
  await browser.close();
  return { posterOk, vertragingMs: BEELD_VERTRAGING_MS };
}

if (process.argv[1]?.endsWith('trailer-laadstand-screenshots.mjs')) {
  const { chromium } = await import('playwright');
  const r = await captureTrailerLaadstand(chromium);
  console.log(JSON.stringify(r, null, 2));
}