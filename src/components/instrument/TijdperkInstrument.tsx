import { episodeMeta } from '@data/episodes/meta';
import type { GameUiState } from '../../game/uiTypes';
import { buildInstrumentMeting } from './buildMeting';
import { KasboekInstrument } from './KasboekInstrument';
import { StandaardInstrument } from './StandaardInstrument';
import type { InstrumentStand } from './types';

export function TijdperkInstrument({
  state,
  stand,
  compact,
}: {
  state: GameUiState;
  stand: InstrumentStand;
  compact?: boolean;
}) {
  const meta = episodeMeta(state.episode);
  const meting = buildInstrumentMeting(state);
  if (meta.periodKey === '1984' && state.episode === 1) {
    return <KasboekInstrument meting={meting} stand={stand} compact={compact} />;
  }
  return <StandaardInstrument meting={meting} stand={stand} compact={compact} />;
}