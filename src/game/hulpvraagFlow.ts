import { loadHulpvraagTonen } from '../lib/onderwijsSettings';
import { loadNabesprekingActief } from '../lib/nabesprekingSettings';
import type { GameAction } from './gameReducer';

export function eindeAfleveringNaPauzekaart(dispatch: (a: GameAction) => void): void {
  if (loadHulpvraagTonen()) {
    dispatch({ type: 'SET_PHASE', phase: 'hulpvraag' });
    return;
  }
  if (loadNabesprekingActief()) {
    dispatch({ type: 'SET_PHASE', phase: 'nabespreking' });
    return;
  }
  dispatch({ type: 'EXIT_TO_HOME' });
}

export function eindeNaHulpvraag(dispatch: (a: GameAction) => void): void {
  if (loadNabesprekingActief()) {
    dispatch({ type: 'SET_PHASE', phase: 'nabespreking' });
  } else {
    dispatch({ type: 'EXIT_TO_HOME' });
  }
}

export function hulpvraagActief(): boolean {
  return loadHulpvraagTonen();
}