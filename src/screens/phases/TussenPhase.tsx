import { compute } from '@engine/compute';
import { episodeContent } from '@data/episodes/content';
import { outcomeHeadline } from '../../game/headline';
import { engineContext } from '../../game/budgetUi';
import { tussenKaartKopteksten, tussenRondeKlaarZin } from '../../game/tussenKaartCopy';
import type { GameAction } from '../../game/gameReducer';
import type { GameUiState } from '../../game/uiTypes';
import { fieldMaxLength } from '../../game/limitsInput';
import { TUSSEN_TAFEL_MAX, normalizeTussenAntwoorden } from '../../game/tussenTafelAntwoord';

export function TussenPhase({ state, dispatch }: { state: GameUiState; dispatch: (a: GameAction) => void }) {
  const res = state.results[1];
  if (!res) return null;
  const content = episodeContent(state.episode);
  const tussen = content.tussenKaart;
  if (!tussen) return null;

  const ctx = engineContext(state);
  const base = compute(1, [], 1, ctx);
  const kopteksten = tussenKaartKopteksten(state.episode, res, state.rounds[1]);
  const antwoorden = normalizeTussenAntwoorden(state.episode, state.tussenTafelAntwoorden);

  return (
    <div className="wrap tussen-wrap" style={{ paddingTop: 24 }}>
      <section className="panel tussen-kopblok">
        <div className="ph">
          <h2>{tussen.title}</h2>
          <span className="live">PAUZE</span>
        </div>
        <p className="note tussen-ronde-klaar">{tussenRondeKlaarZin(state.episode, 1)}</p>
        {kopteksten.kop ? <p className="big tussen-plaats-kop">{kopteksten.kop}</p> : null}
        {content.usesDemoBudget ? (
          <p className="body tussen-dynamisch-regel">{outcomeHeadline(res, base)}</p>
        ) : kopteksten.dynamisch ? (
          <p className="body tussen-dynamisch-regel">{kopteksten.dynamisch}</p>
        ) : null}
        {kopteksten.aankondiging ? (
          <p className="note tussen-aankondiging">{kopteksten.aankondiging}</p>
        ) : null}
      </section>
      {tussen.tafelvragen.map((q, index) => (
        <div className="q tussen-tafelvraag invul-blok" key={q.slice(0, 48)}>
          <span className="tag">TAFELVRAAG</span>
          <div className="invul-blok-inhoud">
            <p className="invul-vraag-tekst">{q}</p>
            <label className="lab" htmlFor={`tussen-antwoord-${index}`}>
              Jullie antwoord (mag leeg blijven)
            </label>
            <textarea
              id={`tussen-antwoord-${index}`}
              className="inp inp-compact intro-eigen-tekst invul-veld"
              rows={3}
              maxLength={fieldMaxLength(TUSSEN_TAFEL_MAX, antwoorden[index] ?? '')}
              value={antwoorden[index] ?? ''}
              autoComplete="off"
              onChange={(e) =>
                dispatch({ type: 'SET_TUSSEN_TAFEL_ANTWOORD', index, value: e.target.value })
              }
            />
          </div>
        </div>
      ))}
      <p className="note">{tussen.note}</p>
      <button type="button" className="btn gold big" onClick={() => dispatch({ type: 'START_ROUND_2' })}>
        {tussen.ctaLabel}
      </button>
    </div>
  );
}