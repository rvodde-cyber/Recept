/**
 * Screenshots + TaskBar-onderrand (y) @ 360×740 — A1 en A2.
 * Vereist: npm run preview. Start: node scripts/.meting-pkg/run-screenshots.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };

async function skipColdIntro(page) {
  await page.getByRole('button', { name: 'Verder' }).click();
  const briefingStart = page.getByRole('button', { name: /Start de scène/i });
  if (await briefingStart.count()) await briefingStart.click();
  const naarScene = page.getByRole('button', { name: 'Naar de scène' });
  await naarScene.waitFor({ state: 'visible', timeout: 60_000 });
  await naarScene.click();
  const stop = page.getByRole('button', { name: 'Stop' });
  await stop.waitFor({ state: 'visible', timeout: 60_000 });
  await stop.click();
}

async function startEpisode(page, cardIndex) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.fill('#pname', 'Testteam');
  await page.locator('.landing-ep-card').nth(cardIndex).click();
  await page.waitForSelector('.episode-trailer__title-mark, .episode-trailer__media img', {
    timeout: 60_000,
  });
  await page.click('.episode-trailer__skip');
  await skipColdIntro(page);
}

async function taskBottomY(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.task');
    if (!el) return null;
    return Math.round(el.getBoundingClientRect().bottom);
  });
}

export async function runMobielScreenshots(chromium) {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });
  const yLog = {};

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();

  for (const [epLabel, cardIndex] of [
    ['a1', 0],
    ['a2', 1],
  ]) {
    await startEpisode(page, cardIndex);
    await page.waitForSelector('.tiles--onderzoek button', { timeout: 60_000 });
    yLog[`${epLabel}-onderzoek`] = await taskBottomY(page);
    await page.screenshot({
      path: join(shotDir, `08-${epLabel}-onderzoek-360.png`),
      fullPage: true,
    });

    await page.locator('.tiles--onderzoek button').first().click();
    await page.locator('.opts .opt').first().click();
    await page.getByRole('button', { name: 'Naar beslissen' }).click();
    await page.waitForSelector('.cardt', { timeout: 60_000 });
    yLog[`${epLabel}-besluit`] = await taskBottomY(page);
    await page.screenshot({
      path: join(shotDir, `09-${epLabel}-besluit-360.png`),
      fullPage: true,
    });

    await page.locator('.cardt').first().click();
    await page.locator('.cardt').nth(1).click();
    await page.getByRole('button', { name: 'Verder: jullie argument' }).click();
    await page.waitForSelector('.argument-panel', { timeout: 60_000 });
    yLog[`${epLabel}-leg-uit`] = await taskBottomY(page);
    await page.screenshot({
      path: join(shotDir, `10-${epLabel}-leg-uit-360.png`),
      fullPage: true,
    });
  }

  await context.close();
  await browser.close();

  const outPath = join(ROOT, 'docs', 'screens', 'mobiel', 'taskbar-y-360.json');
  writeFileSync(outPath, JSON.stringify({ viewport: VIEWPORT, taskBottomY: yLog }, null, 2));
  console.log('TaskBar onderzijde (px vanaf boven):', yLog);
  console.log('Screenshots 08–10 in', shotDir);
}