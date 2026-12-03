import { describe, expect, it } from 'vitest';
import { freshEpisode } from '../../src/game/budgetUi';
import { gameReducer } from '../../src/game/gameReducer';
import { buildTeamExport } from '../../src/game/teamExport';
import { tussenTafelVragen } from '../../src/game/tussenTafelAntwoord';

describe('tussenkaart tafelantwoorden', () => {
  it.each([1, 2, 3, 4, 5] as const)('A%i: één veld per tafelvraag', (ep) => {
    const vragen = tussenTafelVragen(ep);
    expect(vragen.length).toBeGreaterThan(0);
    let state = freshEpisode(ep);
    state = gameReducer(state, {
      type: 'SET_TUSSEN_TAFEL_ANTWOORD',
      index: 0,
      value: `Antwoord ep ${ep}`,
    });
    expect(state.tussenTafelAntwoorden[0]).toBe(`Antwoord ep ${ep}`);
    const exp = buildTeamExport(state);
    expect(exp.teamAntwoorden?.tussen?.vragen).toEqual(vragen);
    expect(exp.teamAntwoorden?.tussen?.antwoorden[0]).toBe(`Antwoord ep ${ep}`);
  });

  it('lege velden: geen export-sectie tussen', () => {
    const state = freshEpisode(1);
    const exp = buildTeamExport(state);
    expect(exp.teamAntwoorden?.tussen).toBeUndefined();
  });
});