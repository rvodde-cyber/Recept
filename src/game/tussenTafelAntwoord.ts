import { episodeContent } from '@data/episodes/content';
import type { EpisodeId } from '@data/episodes/meta';
import type { GameUiState } from './uiTypes';
import { INTRO_EIGEN_MAX } from './introAntwoord';

export { INTRO_EIGEN_MAX as TUSSEN_TAFEL_MAX };

export function tussenTafelVragen(episode: EpisodeId): readonly string[] {
  return episodeContent(episode).tussenKaart?.tafelvragen ?? [];
}

export function sliceTussenAntwoord(value: string): string {
  return value.slice(0, INTRO_EIGEN_MAX);
}

export function normalizeTussenAntwoorden(episode: EpisodeId, antwoorden: string[] | undefined): string[] {
  const n = tussenTafelVragen(episode).length;
  const base = antwoorden ?? [];
  const out = base.slice(0, n).map((s) => (typeof s === 'string' ? s : ''));
  while (out.length < n) out.push('');
  return out;
}

export function heeftTussenExport(state: GameUiState): boolean {
  return normalizeTussenAntwoorden(state.episode, state.tussenTafelAntwoorden).some((a) => a.trim());
}