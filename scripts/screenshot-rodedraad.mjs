/**
 * Rode draad @ 360 — 3 en 5 gespeelde delen.
 * Vereist: npm run preview en playwright (.meting-pkg).
 * node scripts/.meting-pkg/run-rodedraad.mjs
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const BASE = process.env.METING_URL ?? 'http://localhost:4173/';
const VIEWPORT = { width: 360, height: 740 };

function terugblikEntries(eps) {
  return eps.map((ep) => ({
    episode: ep,
    kant: 'mens',
    tellingen: { mens: 2, regels: 0, resultaat: 0 },
    verborgenRichting: null,
    observatieIds: [],
    waarden: [],
    exportVersion: 1,
    keuzeRegels: [`Deel ${ep}: interventies in gewone taal`],
  }));
}

function minimalSave() {
  return {
    v: 5,
    episode: 5,
    opvolging: null,
    conceptLog: [],
    playerName: 'Testteam',
    team: '',
    round: 1,
    phase: 'rodedraad',
    rounds: { 1: { cards: [], acties: [], verm: null, pilot: null, spoken: [], w: ['', '', ''], mot: '', argument: '', tegenargument: '', minOn: false, min: '', bud: {}, coldSub: 0, trailerDone: false, sceneGestartOp: null, reacted: false }, 2: { cards: [], acties: [], verm: null, pilot: null, spoken: [], w: ['', '', ''], mot: '', argument: '', tegenargument: '', minOn: false, min: '', bud: {}, coldSub: 0, trailerDone: false, sceneGestartOp: null, reacted: false } },
    results: {},
    tLeft: 600,
    timerOn: false,
    chatTab: 'g',
    inbox: [],
    msgText: {},
    msgTimes: {},
    read: {},
    typingId: null,
    dynamicBerichten: {},
    deliveredPhases: {},
    pendingReacties: false,
    dilemma: { choice: null, text: '', done: false },
    hidden: { menselijkeMaat: 50, eerlijkheid: 50, logMm: [], logEer: [] },
    hiddenBeginDeel: { menselijkeMaat: 50, eerlijkheid: 50 },
    interventieMeters: null,
    tijdgeestGeluidAan: false,
    trailerGezien: {},
    filmKind: null,
    gok: null,
    introEigenTekst: '',
    tussenTafelAntwoorden: [],
    gesprekskaarten: [],
    hulpvraag: null,
    rodeDraadAntwoorden: ['', '', ''],
  };
}

export async function captureRodeDraadScreens(chromium) {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });

  for (const [file, eps] of [
    ['14-rode-draad-3-360', [1, 3, 5]],
    ['15-rode-draad-5-360', [1, 2, 3, 4, 5]],
  ]) {
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.addInitScript(
      ({ entries, save }) => {
        localStorage.setItem('recept-terugblik-geschiedenis', JSON.stringify(entries));
        localStorage.setItem('recept-game-v5', JSON.stringify(save));
      },
      { entries: terugblikEntries(eps), save: minimalSave() },
    );
    const url = BASE.includes('?') ? `${BASE}&docent=1` : `${BASE}?docent=1`;
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const resume = page.getByRole('button', { name: /doorgaan waar je was/i });
    if (await resume.isVisible().catch(() => false)) await resume.click();
    await page.waitForSelector('.rodedraad', { timeout: 25_000 });
    await page.screenshot({ path: join(shotDir, `${file}.png`), fullPage: true });
    await context.close();
    await browser.close();
  }
}