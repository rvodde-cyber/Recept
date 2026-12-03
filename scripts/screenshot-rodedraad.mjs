/**
 * Rode draad @ 360 — docent (15) en speler (16), vijf delen.
 * Vereist: npm run preview en playwright (.meting-pkg).
 * node scripts/.meting-pkg/run-rodedraad.mjs
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };

function loadSeedPayload(episodes) {
  const script = join(ROOT, 'scripts', 'rodeDraadSeedData.ts');
  const run = spawnSync('npx', ['tsx', script, '--json', episodes.join(',')], {
    cwd: ROOT,
    encoding: 'utf8',
    shell: true,
  });
  if (run.status !== 0) {
    throw new Error(run.stderr || run.stdout || 'rodeDraadSeedData mislukt');
  }
  return JSON.parse(run.stdout.trim());
}

async function capturePage(chromium, { file, docent, episodes }) {
  const { entries, save } = loadSeedPayload(episodes);
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.addInitScript(
    ({ payload }) => {
      localStorage.setItem('recept-terugblik-geschiedenis', JSON.stringify(payload.entries));
      localStorage.setItem('recept-game-v5', JSON.stringify(payload.save));
    },
    { payload: { entries, save } },
  );
  const baseUrl = docent
    ? BASE.includes('?')
      ? `${BASE}&docent=1`
      : `${BASE}?docent=1`
    : (() => {
        const u = new URL(BASE, 'http://127.0.0.1');
        u.searchParams.delete('docent');
        return u.pathname === '/' ? `${u.origin}/` : u.toString();
      })();
  await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  const resume = page.getByRole('button', { name: /doorgaan waar je was/i });
  if (await resume.isVisible().catch(() => false)) await resume.click();
  await page.waitForSelector('.rodedraad', { timeout: 25_000 });
  if (docent) {
    await page.waitForSelector('button:has-text("Exporteer keuzeketen")', { timeout: 10_000 }).catch(() => {});
  } else {
    await page.waitForSelector('.rodedraad', { timeout: 5_000 });
    const exportBtn = page.getByRole('button', { name: /exporteer keuzeketen/i });
    if (await exportBtn.count()) throw new Error('Spelersmodus: exportknop zichtbaar');
  }
  await page.screenshot({ path: join(shotDir, `${file}.png`), fullPage: true });
  await context.close();
  await browser.close();
}

export async function captureRodeDraadScreens(chromium) {
  const eps = [1, 2, 3, 4, 5];
  await capturePage(chromium, { file: '15-rode-draad-5-360', docent: true, episodes: eps });
  await capturePage(chromium, { file: '16-rode-draad-5-speler-360', docent: false, episodes: eps });
}