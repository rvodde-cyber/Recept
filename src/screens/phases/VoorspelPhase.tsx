import { episodeContent } from '@data/episodes/content';
import type { GameAction } from '../../game/gameReducer';
import type { GameUiState } from '../../game/uiTypes';
import { mtKoosPiotrInDienst, resolveTestamentForSpel } from '@data/piotrSpel';
import { useDocentMode } from '../../hooks/useDocentMode';
import { eindeAfleveringNaPauzekaart } from '../../game/hulpvraagFlow';
import { fieldMaxLength } from '../../game/limitsInput';
import {
  INTRO_EIGEN_MAX,
  heeftIntroAntwoord,
  introKeuzeVereist,
} from '../../game/introAntwoord';

const GOK_EP4 = [
  { id: 'marco', t: 'Marco' },
  { id: 'sanne', t: 'Sanne' },
  { id: 'lies', t: 'Lies' },
  { id: 'zus', t: 'Jullie, als zus van Harrie' },
] as const;

function IntroKeuzeBlok({
  titelId,
  vraag,
  opties,
  gok,
  eigenTekst,
  dispatch,
}: {
  titelId: string;
  vraag: string;
  opties: readonly { id: string; label: string }[];
  gok: string | null;
  eigenTekst: string;
  dispatch: (a: GameAction) => void;
}) {
  return (
    <section className="panel" aria-labelledby={titelId}>
      <div className="ph">
        <h2 id={titelId}>INTRO</h2>
      </div>
      <p className="note">{vraag}</p>
      <fieldset className="intro-keuze-field">
        <legend className="sr-only">Kies een stelling</legend>
        <div className="opts" role="radiogroup" aria-labelledby={titelId}>
          {opties.map((g) => (
            <button
              key={g.id}
              type="button"
              className="opt"
              role="radio"
              aria-checked={gok === g.id}
              onClick={() => dispatch({ type: 'SET_GOK', id: g.id })}
            >
              {g.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="lab" htmlFor="intro-eigen">
        Of zeg het in je eigen woorden
      </label>
      <textarea
        id="intro-eigen"
        className="inp inp-compact intro-eigen-tekst"
        style={{ maxWidth: 360, width: '100%' }}
        rows={3}
        maxLength={fieldMaxLength(INTRO_EIGEN_MAX, eigenTekst)}
        value={eigenTekst}
        autoComplete="off"
        onChange={(e) => dispatch({ type: 'SET_INTRO_EIGEN_TEKST', value: e.target.value })}
      />
    </section>
  );
}

export function VoorspelPhase({ state, dispatch }: { state: GameUiState; dispatch: (a: GameAction) => void }) {
  const content = episodeContent(state.episode);
  const pauze = content.pauzeKaart;
  const keuzeVereist = introKeuzeVereist(state.episode);
  const kanVerder = heeftIntroAntwoord(state);

  if (pauze && state.episode !== 4) {
    const voorspelling = pauze.voorspelling;
    return (
    <div className="wrap" style={{ paddingTop: 24 }}>
      <section className="panel">
        <div className="ph">
          <h2>PAUZEKAART</h2>
          <span className="live">{pauze.liveLabel ?? `EINDE AFLEVERING ${state.episode}`}</span>
        </div>
        {pauze.intro ? <p className="body">{pauze.intro}</p> : null}
      </section>
      {pauze.tafelvragen.map((q) => (
        <div className="q" key={q.slice(0, 48)}>
          <span className="tag">TAFELVRAAG</span>
          <p>{q}</p>
        </div>
      ))}
      {voorspelling ? (
        <IntroKeuzeBlok
          titelId="pauze-intro-kop"
          vraag={voorspelling.vraag}
          opties={voorspelling.opties}
          gok={state.gok}
          eigenTekst={state.introEigenTekst}
          dispatch={dispatch}
        />
      ) : null}
      {!kanVerder && keuzeVereist ? (
        <p className="note argument-hint">Kies een stelling of schrijf je eigen antwoord.</p>
      ) : null}
      <button
        type="button"
        className="btn gold big"
        disabled={!kanVerder}
        onClick={() => eindeAfleveringNaPauzekaart(dispatch, state.episode)}
      >
        Verder
      </button>
      <button type="button" className="btn ghost" onClick={() => dispatch({ type: 'EXIT_TO_HOME' })}>
        Terug naar afleveringen
      </button>
    </div>
    );
  }

  const docent = useDocentMode();
  const inDienst = mtKoosPiotrInDienst(state.rounds[2].bud);
  const testament = resolveTestamentForSpel(inDienst, docent);

  return (
    <div className="wrap" style={{ paddingTop: 24 }}>
      <section className="panel">
        <div className="ph">
          <h2>WORDT VERVOLGD</h2>
          <span className="live">EINDE AFLEVERING 4</span>
        </div>
        <p className="big">Harrie overlijdt in 2031. In zijn testament is één zin doorgestreept.</p>
        {!testament.base.isFallback ? (
          <>
            <h3 className="data" style={{ marginTop: 16 }}>
              2031 — TESTAMENT
            </h3>
            <p className="body">{testament.base.tekst}</p>
            {!testament.variant.isFallback ? (
              <p className="body">
                {testament.variant.showConceptLabel ? <span className="concept-tag">CONCEPT </span> : null}
                {testament.variant.tekst}
              </p>
            ) : null}
          </>
        ) : null}
      </section>
      <div className="q">
        <span className="tag">TAFELVRAAG</span>
        <p>Wat hebben jullie aan Harries opvolger nagelaten, behalve geld?</p>
      </div>
      <IntroKeuzeBlok
        titelId="ep4-intro-kop"
        vraag="Wie krijgt de beslissende stem over het bedrijf?"
        opties={GOK_EP4.map((g) => ({ id: g.id, label: g.t }))}
        gok={state.gok}
        eigenTekst={state.introEigenTekst}
        dispatch={dispatch}
      />
      {!kanVerder ? <p className="note argument-hint">Kies een stelling of schrijf je eigen antwoord.</p> : null}
      <button
        type="button"
        className="btn gold big"
        disabled={!kanVerder}
        onClick={() => eindeAfleveringNaPauzekaart(dispatch, state.episode)}
      >
        Verder
      </button>
      <button type="button" className="btn ghost" onClick={() => dispatch({ type: 'EXIT_TO_HOME' })}>
        Terug naar afleveringen
      </button>
    </div>
  );
}