/**
 * A1 tussenkaart @ 360.
 */
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..');
const VIEWPORT = { width: 360, height: 740 };

const state = {
  v: 5,
  episode: 1,
  opvolging: null,
  conceptLog: [],
  playerName: 'Testteam',
  team: '',
  round: 1,
  phase: 'tussen',
  rounds: {
    1: {
      cards: ['a1-1-1', 'a1-1-2'],
      acties: [],
      verm: 'gerrit',
      pilot: null,
      spoken: [],
      w: ['productiviteit', 'betrokkenheid', 'verzuim'],
      mot: '',
      argument: 'Test',
      tegenargument: 'Test',
      minOn: false,
      min: '',
      bud: {},
      coldSub: 0,
      trailerDone: true,
      sceneGestartOp: Date.now(),
      reacted: true,
    },
    2: {
      cards: [],
      acties: [],
      verm: null,
      pilot: null,
      spoken: [],
      w: ['', '', ''],
      mot: '',
      argument: '',
      tegenargument: '',
      minOn: false,
      min: '',
      bud: {},
      coldSub: 0,
      trailerDone: false,
      sceneGestartOp: null,
      reacted: false,
    },
  },
  results: {
    1: { contra: false, V: 55, W: 48, syn: false, verz: 18, P0: 52, B: 50, winst: 0, bud: {} },
  },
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
  interventieMeters: {
    productiviteit: 50,
    betrokkenheid: 50,
    verzuim: 3,
    verloop: 4,
  },
  tijdgeestGeluidAan: false,
  trailerGezien: { 1: true },
  filmKind: null,
  gok: null,
  introEigenTekst: '',
  tussenTafelAntwoorden: [''],
  gesprekskaarten: [],
  hulpvraag: null,
  rodeDraadAntwoorden: ['', '', ''],
};

export async function captureTussenA1(chromium, baseUrl = process.env.METING_URL ?? 'http://localhost:4173/') {
  const shotDir = join(ROOT, 'docs', 'screens', 'mobiel');
  mkdirSync(shotDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.addInitScript((save) => {
    localStorage.setItem('recept-game-v5', JSON.stringify(save));
  }, state);
  const url = baseUrl.includes('?') ? `${baseUrl}&docent=1` : `${baseUrl}?docent=1`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const hervat = page.getByRole('button', { name: /doorgaan waar je was/i });
  if (await hervat.isVisible().catch(() => false)) await hervat.click();
  await page.waitForSelector('.tussen-ronde-klaar', { timeout: 25_000 });
  await page.screenshot({ path: join(shotDir, '13-tussen-a1-360.png'), fullPage: true });
  await context.close();
  await browser.close();
}