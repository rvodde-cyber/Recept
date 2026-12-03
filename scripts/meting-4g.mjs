/**
 * Eenmalige 4G-meting — geen wijziging package.json in projectroot.
 * Gebruik: npm run preview (aparte terminal), daarna:
 *   node scripts/.meting-pkg/run.mjs
 * (playwright alleen in scripts/.meting-pkg/node_modules)
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const RUNS = Number(process.env.METING_RUNS ?? 3);
const VIEWPORT = { width: 360, height: 740 };

const PROFILES = {
  slow4g: {
    name: 'Slow 4G',
    download: (1.6 * 1_000_000) / 8,
    upload: (0.75 * 1_000_000) / 8,
    latency: 150,
    cpu: 4,
  },
  fast4g: {
    name: 'Fast 4G',
    download: (9 * 1_000_000) / 8,
    upload: (4.5 * 1_000_000) / 8,
    latency: 85,
    cpu: 1,
  },
};

function median(nums) {
  const s = [...nums].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

export async function runMeasurement(chromium) {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });

  async function applyNetwork(cdp, profile) {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: profile.download,
      uploadThroughput: profile.upload,
      latency: profile.latency,
    });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  }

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

  async function flowToBesluit(page) {
    await page.fill('#pname', 'Testteam');
    await page.locator('.landing-ep-card').first().click();
    await page.waitForSelector('.episode-trailer__title-mark, .episode-trailer__media img', {
      timeout: 60_000,
    });
    await page.click('.episode-trailer__skip');
    await page.waitForSelector('.intro-split, .intro-in', { timeout: 30_000 });
    await skipColdIntro(page);
    await page.waitForSelector('.tiles--onderzoek button', { timeout: 60_000 });
    await page.locator('.tiles--onderzoek button').first().click();
    await page.locator('.opts .opt').first().click();
    await page.getByRole('button', { name: 'Naar beslissen' }).click();
    await page.waitForSelector('.cardt', { timeout: 180_000 });
  }

  async function waitMenuBackground(page, timeout = 120_000) {
    const t = Date.now();
    await page.waitForFunction(
      () => {
        const el = document.querySelector('.landing-bg');
        if (!el) return false;
        const bg = getComputedStyle(el).backgroundImage;
        return bg && bg !== 'none' && bg.includes('MENU');
      },
      { timeout },
    );
    return Date.now() - t;
  }

  async function waitTrailerImgDecoded(page, timeout = 120_000) {
    const t = Date.now();
    await page.waitForFunction(
      () => {
        const img = document.querySelector('.episode-trailer__media img');
        return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
      },
      { timeout },
    );
    return Date.now() - t;
  }

  async function measureRun(page, profile, episodeCardIndex = 0) {
    const cdp = await page.context().newCDPSession(page);
    await applyNetwork(cdp, profile);

    let landingBytes = 0;
    let landingDone = false;
    let trailerBytes = 0;
    let trailerMeasuring = false;
    cdp.on('Network.loadingFinished', (e) => {
      if (!landingDone) landingBytes += e.encodedDataLength ?? 0;
      else if (trailerMeasuring) trailerBytes += e.encodedDataLength ?? 0;
    });

    const t0 = Date.now();
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1.landing-title', { timeout: 120_000 });
    const landingMs = Date.now() - t0;
    const menuBgMs = await waitMenuBackground(page);
    landingDone = true;

    const tCache = Date.now();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1.landing-title', { timeout: 120_000 });
    const cacheLandingMs = Date.now() - tCache;

    const tTrailer = Date.now();
    trailerMeasuring = true;
    await page.fill('#pname', 'Testteam');
    await page.locator('.landing-ep-card').nth(episodeCardIndex).click();
    await page.waitForSelector('.episode-trailer__title-mark', { timeout: 120_000 });
    const trailerPosterMs = Date.now() - tTrailer;
    const trailerImgDecodedMs = await waitTrailerImgDecoded(page);
    const trailerVisibleMs = trailerPosterMs;

    const tIntro = Date.now();
    await page.click('.episode-trailer__skip');
    await page.waitForSelector('.intro-split, .intro-in', { timeout: 60_000 });
    const introMs = Date.now() - tIntro;

    const tKeuze = Date.now();
    await skipColdIntro(page);
    await page.waitForSelector('.tiles--onderzoek button', { timeout: 60_000 });
    await page.locator('.tiles--onderzoek button').first().click();
    await page.locator('.opts .opt').first().click();
    await page.getByRole('button', { name: 'Naar beslissen' }).click();
    await page.waitForSelector('.cardt', { timeout: profile.latency >= 100 ? 180_000 : 60_000 });
    const keuzeMs = Date.now() - tKeuze;

    trailerMeasuring = false;
    return {
      landingMs,
      transferBytes: landingBytes,
      menuBgMs,
      cacheLandingMs,
      trailerVisibleMs,
      trailerPosterMs,
      trailerImgDecodedMs,
      trailerEncodedBytes: trailerBytes,
      introMs,
      keuzeMs,
      episodeCardIndex,
    };
  }

  const browser = await chromium.launch({ headless: true });
  const results = {};

  for (const [key, profile] of Object.entries(PROFILES)) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
      const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: 2,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      try {
        runs.push(await measureRun(page, profile));
      } finally {
        await context.close();
      }
    }
    results[key] = {
      profile: profile.name,
      median: {
        landingMs: median(runs.map((r) => r.landingMs)),
        transferBytes: median(runs.map((r) => r.transferBytes)),
        menuBgMs: median(runs.map((r) => r.menuBgMs)),
        cacheLandingMs: median(runs.map((r) => r.cacheLandingMs)),
        trailerVisibleMs: median(runs.map((r) => r.trailerVisibleMs)),
        trailerImgDecodedMs: median(runs.map((r) => r.trailerImgDecodedMs)),
        trailerEncodedBytes: median(runs.map((r) => r.trailerEncodedBytes)),
        introMs: median(runs.map((r) => r.introMs)),
        keuzeMs: median(runs.map((r) => r.keuzeMs)),
      },
      runs,
    };
  }

  const shotCtx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const shotPage = await shotCtx.newPage();
  await shotPage.goto(BASE, { waitUntil: 'domcontentloaded' });
  await shotPage.screenshot({ path: join(shotDir, '01-landingspagina.png'), fullPage: true });
  await shotPage.fill('#pname', 'Testteam');
  await shotPage.locator('.landing-ep-card').first().click();
  await shotPage.waitForSelector('.episode-trailer__title-mark', { timeout: 60_000 });
  await shotPage.screenshot({ path: join(shotDir, '02-trailer-laadstand.png'), fullPage: true });
  await waitTrailerImgDecoded(shotPage);
  await shotPage.screenshot({ path: join(shotDir, '02b-trailer-eerste-beeld.png'), fullPage: true });
  await shotPage.click('.episode-trailer__skip');
  await shotPage.waitForSelector('.intro-split, .intro-in');
  await shotPage.screenshot({ path: join(shotDir, '03-introscherm.png'), fullPage: true });
  await skipColdIntro(shotPage);
  await shotPage.waitForSelector('.tiles--onderzoek button', { timeout: 60_000 });
  await shotPage.screenshot({ path: join(shotDir, '04-onderzoek-kasboek.png'), fullPage: true });
  await shotPage.locator('.tiles--onderzoek button').first().click();
  await shotPage.locator('.opts .opt').first().click();
  await shotPage.getByRole('button', { name: 'Naar beslissen' }).click();
  await shotPage.waitForSelector('.cardt', { timeout: 60_000 });
  await shotPage.screenshot({ path: join(shotDir, '05-eerste-keuze.png'), fullPage: true });
  await shotCtx.close();

  const slowProfile = PROFILES.slow4g;
  results.episodesSlow4g = {};
  for (const [label, idx] of [
    ['A2', 1],
    ['A3', 2],
  ]) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
      const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: 2,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      try {
        runs.push(await measureRun(page, slowProfile, idx));
      } finally {
        await context.close();
      }
    }
    results.episodesSlow4g[label] = {
      median: {
        trailerImgDecodedMs: median(runs.map((r) => r.trailerImgDecodedMs)),
        keuzeMs: median(runs.map((r) => r.keuzeMs)),
      },
      runs,
    };
  }

  await browser.close();
  return results;
}

async function main() {
  const { chromium } = await import('playwright');
  const results = await runMeasurement(chromium);
  writeFileSync(join(ROOT, 'scripts', 'meting-4g-output.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}

if (process.argv[1]?.endsWith('meting-4g.mjs')) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}