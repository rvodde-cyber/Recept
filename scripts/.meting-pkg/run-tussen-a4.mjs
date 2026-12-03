import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dir, '..', '..');
const { freshEpisode } = await import(pathToFileURL(join(ROOT, 'src', 'game', 'budgetUi.ts')).href);
const mod = await import(pathToFileURL(join(__dir, '..', 'screenshot-tussen-a4.mjs')).href);
const state = {
  ...freshEpisode(4),
  playerName: 'Testteam',
  phase: 'tussen',
  round: 1,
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
};
await mod.captureTussenA4(chromium, state);
console.log('Geschreven: docs/screens/mobiel/12-tussen-a4-360.png');