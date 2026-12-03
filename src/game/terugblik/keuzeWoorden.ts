import { episodeContent } from '@data/episodes/content';
import { INTERVENTIE_BY_ID } from '@data/interventies/all';
import { DILEMMA_EP4_PIOTR } from '@data/dilemmas/ep4-piotr';
import { usesInterventieMotor } from '@data/episodes/motor';
import { interventieKeuzeIndex, interventieKeuzeLabel } from '../../lib/interventieKeuzeLabel';
import { resolveIntroKeuzeLabel } from '../introAntwoord';
import { roundDefFor } from '../roundSource';
import type { GameUiState } from '../uiTypes';

export function kaartNaam(state: GameUiState, round: 1 | 2, id: string): string {
  const D = roundDefFor({ ...state, round });
  if (state.episode === 4) {
    const c = D.cards.find((x) => x.id === id);
    return c?.t ?? id;
  }
  const naam = INTERVENTIE_BY_ID[id]?.naam ?? id;
  if (usesInterventieMotor(state.episode)) {
    const idx = interventieKeuzeIndex(round, id, D.cards.map((c) => c.id));
    if (idx >= 0) {
      return `${interventieKeuzeLabel(round, idx)} — ${naam}`;
    }
  }
  return naam;
}

/** Keuzes in gewone taal voor opslag op het scherm Rode draad. */
export function buildKeuzeRegels(state: GameUiState): string[] {
  const regels: string[] = [];
  const intro = resolveIntroKeuzeLabel(state);
  if (intro) regels.push(`Pauzekaart: ${intro}`);

  const content = episodeContent(state.episode);
  const roundNums = content.roundCount === 2 ? ([1, 2] as const) : ([1] as const);
  for (const n of roundNums) {
    const ui = state.rounds[n];
    if (!ui.cards.length && !ui.argument && !ui.verm) continue;
    const D = roundDefFor({ ...state, round: n });
    const verm = D.verm.find((v) => v.id === ui.verm);
    if (verm?.t) regels.push(`Ronde ${n} — vermoeden: ${verm.t}`);
    if (ui.cards.length) {
      regels.push(
        `Ronde ${n} — interventies: ${ui.cards.map((id) => kaartNaam(state, n, id)).join(' en ')}`,
      );
    }
    if (ui.argument.trim()) regels.push(`Ronde ${n} — waarom: ${ui.argument.trim()}`);
  }

  if (state.opvolging) regels.push(`Opvolging: ${state.opvolging}`);
  if (state.dilemma.done && state.episode === 4) {
    const keuze = state.dilemma.choice;
    if (keuze) {
      const extra =
        keuze === 'prive' && state.dilemma.text.trim()
          ? ` — “${state.dilemma.text.trim()}”`
          : '';
      regels.push(`${DILEMMA_EP4_PIOTR.titel}: ${keuze}${extra}`);
    }
  }

  return regels;
}