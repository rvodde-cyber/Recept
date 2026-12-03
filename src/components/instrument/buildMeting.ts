import { episodeMeta } from '@data/episodes/meta';
import type { ComputeResult } from '@engine/types';
import { bcalc, engineContext } from '../../game/budgetUi';
import type { GameUiState } from '../../game/uiTypes';
import { START_METERS } from './startwaarden';
import type { InstrumentMeting, MeterWaarden } from './types';

function uitResult(res: ComputeResult): MeterWaarden {
  return {
    productiviteit: Math.round(res.P0),
    betrokkenheid: Math.round(res.B),
    verzuim: res.verz,
    verloop: res.verl,
  };
}

export function buildInstrumentMeting(state: GameUiState): InstrumentMeting {
  const meta = episodeMeta(state.episode);
  const round = state.round;
  const res = state.results[round];
  const prevRes = round === 2 ? state.results[1] : undefined;
  const vergelijkMet: 'start' | 'vorige-ronde' = round === 2 && prevRes ? 'vorige-ronde' : 'start';

  const huidig = res ? uitResult(res) : { ...START_METERS };
  let vorig: MeterWaarden | null = null;
  if (res) {
    vorig = prevRes ? uitResult(prevRes) : { ...START_METERS };
  } else if (round === 2 && prevRes) {
    vorig = uitResult(prevRes);
  } else {
    vorig = null;
  }

  const ctx = engineContext(state);
  const { left } = bcalc(state, state.rounds[round], ctx);

  return {
    ronde: round,
    heeftResultaat: Boolean(res),
    huidig,
    vorig,
    vergelijkMet,
    kas: { punten: left },
    periodKey: meta.periodKey,
  };
}