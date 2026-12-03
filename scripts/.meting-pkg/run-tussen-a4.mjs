import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..', '..');
const mod = await import(pathToFileURL(join(__dir, '..', 'screenshot-tussen-a4.mjs')).href);

/** Minimale v5-save: A4 tussenkaart na ronde 1 (geen Node-import van @data). */
const state = {
  v: 5,
  episode: 4,
  opvolging: null,
  conceptLog: [],
  playerName: 'Testteam',
  team: '',
  round: 1,
  phase: 'tussen',
  rounds: {
    1: {
      cards: ['A', 'D'],
      acties: [],
      verm: 'defensie',
      pilot: 'pilot',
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
    1: {
      contra: false,
      V: 60,
      W: 40,
      syn: false,
      verz: 22,
      P0: 55,
      B: 48,
      winst: 0,
      bud: {},
    },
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
  interventieMeters: null,
  tijdgeestGeluidAan: false,
  trailerGezien: { 4: true },
  filmKind: null,
  gok: null,
  introEigenTekst: '',
  tussenTafelAntwoorden: ['', ''],
  gesprekskaarten: [],
  hulpvraag: null,
  rodeDraadAntwoorden: ['', '', ''],
};

const base = process.env.METING_URL ?? 'http://localhost:4173/';
await mod.captureTussenA4(chromium, state, base);
console.log('Geschreven: docs/screens/mobiel/12-tussen-a4-360.png');