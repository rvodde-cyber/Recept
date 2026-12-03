import type { EpisodeId } from '@data/episodes/meta';
import { loadHulpvraagTonen } from '../lib/onderwijsSettings';
import { loadNabesprekingActief } from '../lib/nabesprekingSettings';
import type { GameAction } from './gameReducer';

function eindeNaEpisode(dispatch: (a: GameAction) => void, episode: EpisodeId): void {
  if (episode === 5) {
    dispatch({ type: 'SET_PHASE', phase: 'rodedraad' });
    return;
  }
  if (loadNabesprekingActief()) {
    dispatch({ type: 'SET_PHASE', phase: 'nabespreking' });
    return;
  }
  dispatch({ type: 'EXIT_TO_HOME' });
}

export function eindeAfleveringNaPauzekaart(
  dispatch: (a: GameAction) => void,
  episode: EpisodeId,
): void {
  if (loadHulpvraagTonen()) {
    dispatch({ type: 'SET_PHASE', phase: 'hulpvraag' });
    return;
  }
  eindeNaEpisode(dispatch, episode);
}

export function eindeNaHulpvraag(dispatch: (a: GameAction) => void, episode: EpisodeId): void {
  eindeNaEpisode(dispatch, episode);
}

export function hulpvraagActief(): boolean {
  return loadHulpvraagTonen();
}