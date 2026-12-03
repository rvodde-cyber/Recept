/**
 * Bouwt localStorage-payloads voor Rode-draad-screenshots met echte terugblik-motor.
 * CLI: npx tsx scripts/rodeDraadSeedData.ts [--json]
 */
import { freshEpisode } from '../src/game/budgetUi';
import { buildKeuzeRegels } from '../src/game/terugblik/keuzeWoorden';
import { toExportEntry } from '../src/game/terugblik/opslag';
import { computeTerugblikDeel } from '../src/game/terugblik/regels';
import type { EpisodeId } from '../data/episodes/meta';
import type { TerugblikExportEntry } from '../src/game/terugblik/types';

/**
 * Screenshot-/demoseed: per deel twee kaarten per ronde.
 * Patronen via `computeTerugblikDeel` (A1–A3/A5: resultaat of evenwicht; A4 ook mens).
 */
export const RODE_DRAAD_KAARTEN: Record<EpisodeId, { r1: string[]; r2: string[] }> = {
  1: { r1: ['a1-1-3', 'a1-1-4'], r2: ['a1-2-3', 'a1-2-4'] },
  2: { r1: ['a2-1-3', 'a2-1-4'], r2: ['a2-2-1', 'a2-2-4'] },
  3: { r1: ['a3-1-1', 'a3-1-2'], r2: ['a3-2-2', 'a3-2-4'] },
  4: { r1: ['D', 'E'], r2: ['F', 'H'] },
  5: { r1: ['a5-1-3', 'a5-1-4'], r2: ['a5-2-3', 'a5-2-4'] },
};

/** Afwijkende kant per deel (controle in `--check`, niet tegen motor forceren). */
const GEWENSTE_KANT: Record<EpisodeId, string> = {
  1: 'resultaat',
  2: 'evenwicht',
  3: 'resultaat',
  4: 'mens',
  5: 'evenwicht',
};

export function buildTerugblikGeschiedenisVoorDelen(episodes: EpisodeId[]): TerugblikExportEntry[] {
  return episodes.map((episode) => {
    const pick = RODE_DRAAD_KAARTEN[episode];
    let state = freshEpisode(episode);
    state.rounds[1].cards = [...pick.r1];
    state.rounds[2].cards = [...pick.r2];
    const result = computeTerugblikDeel(state);
    const verwacht = GEWENSTE_KANT[episode];
    if (process.argv.includes('--check') && result.kant !== verwacht) {
      throw new Error(
        `Rode-draad-seed: A${episode} verwacht kant ${verwacht}, motor gaf ${result.kant} (${JSON.stringify(result.tellingen)})`,
      );
    }
    const entry = toExportEntry(result);
    entry.keuzeRegels = buildKeuzeRegels(state);
    return entry;
  });
}

export function minimalRodeDraadSave() {
  return {
    v: 5,
    episode: 5,
    opvolging: null,
    conceptLog: [],
    playerName: 'Testteam',
    team: '',
    round: 1,
    phase: 'rodedraad',
    rounds: {
      1: {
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

const isMain =
  process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/rodeDraadSeedData.ts') ||
  process.argv[1]?.replace(/\\/g, '/').endsWith('rodeDraadSeedData.ts');

function episodesFromArgv(): EpisodeId[] {
  const jsonIdx = process.argv.indexOf('--json');
  const arg = jsonIdx >= 0 ? process.argv[jsonIdx + 1] : undefined;
  if (arg && /^\d/.test(arg) && !arg.startsWith('{')) {
    return arg.split(',').map((n) => Number(n.trim()) as EpisodeId);
  }
  return [1, 2, 3, 4, 5];
}

if (isMain) {
  const eps = episodesFromArgv();
  const entries = buildTerugblikGeschiedenisVoorDelen(eps);
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ entries, save: minimalRodeDraadSave() }));
  } else {
    for (const e of entries) {
      console.log(`A${e.episode}: ${e.kant}`, e.keuzeRegels?.join(' | '));
    }
  }
}