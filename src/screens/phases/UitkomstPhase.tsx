import { compute } from '@engine/compute';
import { episodeContent } from '@data/episodes/content';
import { usesInterventieMotor } from '@data/episodes/motor';
import { INTERVENTIE_BY_ID } from '@data/interventies/all';
import { uitkomstKopVoor } from '@data/interventies/uitkomstKoppen';
import { episodeMeta } from '@data/episodes/meta';
import { TaskBar } from '../../components/TaskBar';
import { ConceptDocentBanner } from '../../components/ConceptDocentBanner';
import { PeriodThemeScope } from '../../components/PeriodThemeScope';
import { InstrumentPanelHead } from '../../components/instrument/InstrumentPanelHead';
import { TijdperkInstrument } from '../../components/instrument/TijdperkInstrument';
import { engineContext } from '../../game/budgetUi';
import { outcomeHeadline } from '../../game/headline';
import { roundDefFor } from '../../game/roundSource';
import { eur } from '../../lib/format';
import {
  uitkomstEindeKnopLabel,
  uitkomstEindeTaskBarSub,
  uitkomstFilmKind,
  uitkomstInterventieKop,
} from '../../lib/uitkomstEindeCopy';
import type { GameAction } from '../../game/gameReducer';
import type { GameUiState } from '../../game/uiTypes';

export function UitkomstPhase({ state, dispatch }: { state: GameUiState; dispatch: (a: GameAction) => void }) {
  const res = state.results[state.round];
  if (!res) return null;

  const content = episodeContent(state.episode);
  const eindeLabel = uitkomstEindeKnopLabel(state.round, content.roundCount);
  const eindeSub = uitkomstEindeTaskBarSub(state.round, content.roundCount);
  const filmKind = uitkomstFilmKind(state.round, content.roundCount);
  const interventieKop = uitkomstInterventieKop(state.round, content.roundCount);

  if (usesInterventieMotor(state.episode)) {
    const D = roundDefFor(state);
    const meta = episodeMeta(state.episode);
    return (
      <>
        <ConceptDocentBanner />
        <TaskBar
          step={4}
          title="UITKOMST"
          lead="Jullie keuzes werken door op de vloer en in het kasboek. Lees de meters en wat er gebeurde."
          sub={eindeSub}
        />
        <div className="uitkomst-instrument-wrap">
          <PeriodThemeScope periodKey={meta.periodKey} hideMeta>
            <section className="panel period-panel instrument-panel instrument-panel--uitkomst">
              <InstrumentPanelHead periodKey={meta.periodKey} badge="UITKOMST" />
              <TijdperkInstrument state={state} stand="ronde" />
            </section>
          </PeriodThemeScope>
          <div className="q uitkomst-instrument-vraag">
            <span className="tag">VRAAG</span>
            <p>{D.q3}</p>
          </div>
        </div>
        <section className="panel">
          <div className="ph">
            <h2>{interventieKop}</h2>
          </div>
          {res.sel.map((c) => {
            const i = INTERVENTIE_BY_ID[c.id];
            return (
              <p key={c.id} className="body">
                <strong>{uitkomstKopVoor(c.id, i?.naam ?? c.t)}</strong> {i?.uitkomsttekst ?? c.d}
              </p>
            );
          })}
        </section>
        <button
          type="button"
          className="btn gold big"
          onClick={() => dispatch({ type: 'PLAY_FILM', kind: filmKind })}
        >
          {eindeLabel}
        </button>
        <button type="button" className="btn ghost" onClick={() => dispatch({ type: 'TRY_AGAIN' })}>
          Ander besluit proberen
        </button>
      </>
    );
  }

  if (!content.usesDemoBudget) {
    const D = roundDefFor(state);
    return (
      <>
        <ConceptDocentBanner />
        <TaskBar
          step={4}
          title="UITKOMST (CONCEPT)"
          lead="Deze houtskoolschets rekent nog niet met de volledige spelmotor. Jullie keuzes zijn wel vastgelegd voor docent en nabespreking."
          sub={eindeSub}
        />
        <section className="panel">
          <p className="body">
            Interventies: {res.sel.map((c) => c.id).join(' en ')}. Crisis: {D.crisis}.
          </p>
        </section>
        <div className="q">
          <span className="tag">VRAAG</span>
          <p>{D.q3}</p>
        </div>
        <button
          type="button"
          className="btn gold big"
          onClick={() => dispatch({ type: 'PLAY_FILM', kind: filmKind })}
        >
          {eindeLabel}
        </button>
        <button type="button" className="btn ghost" onClick={() => dispatch({ type: 'TRY_AGAIN' })}>
          Ander besluit proberen
        </button>
      </>
    );
  }

  const ctx = engineContext(state);
  const base = compute(state.round, [], 1, ctx);
  const D = roundDefFor(state);
  const v = D.verm.find((x) => x.id === state.rounds[state.round].verm);
  const fits = res.sel.filter((k) => k.fit).length;

  const verdicts = [
    {
      k: 'PAST HET BIJ DE CRISIS?',
      v: fits ? '×1,3' : '×1,0',
      x: fits
        ? `Minstens één interventie past bij de ${D.crisis}. Daardoor werkt jullie besluit sterker.`
        : `Geen interventie pakt de ${D.crisis} aan. Daardoor werkt jullie besluit niet extra.`,
      good: fits > 0,
      bad: false,
    },
    {
      k: 'VERSTERKEN ZE ELKAAR?',
      v: res.contra ? 'Dubbel signaal' : res.syn ? '+2 synergie' : 'Geen versterking',
      x: res.contra
        ? 'De twee interventies gaan tegen elkaar in. Dat kost vertrouwen (−5).'
        : res.syn
          ? 'De twee interventies versterken elkaar.'
          : 'Geen extra effect: beide interventies zitten in hetzelfde domein.',
      good: res.syn,
      bad: res.contra,
    },
    {
      k: 'KLOPTE JULLIE VERMOEDEN?',
      v: `×${String(v?.q ?? 1).replace('.', ',')}`,
      x: `Jullie vermoeden was ${v?.o ?? 'onbekend'}.`,
      good: (v?.q ?? 1) > 1,
      bad: (v?.q ?? 1) < 1,
    },
    {
      k: 'IS DE BASIS OP ORDE?',
      v: `${Math.round(res.g * 100)}%`,
      x:
        res.g < 1
          ? 'Medewerkers weten nog niet goed wat er van hen verwacht wordt. Daardoor tellen erkenning, erbij horen en groei maar gedeeltelijk mee.'
          : 'De basis is op orde: alles telt volledig mee.',
      good: res.g >= 1,
      bad: res.g < 0.9,
    },
    {
      k: 'WAAR GING HET GELD HEEN?',
      v: eur(res.bud.mensen ?? 0),
      x: `naar mensen, tegenover ${eur(res.bud.directie ?? 0)} naar de directie.`,
      good: (res.bud.mensen ?? 0) > (res.bud.directie ?? 0),
      bad: (res.bud.mensen ?? 0) < (res.bud.directie ?? 0),
    },
  ];

  const bes = base.hr.totaal - res.hr.totaal;

  return (
    <>
      <TaskBar
        step={4}
        title="UITKOMST"
        lead="TEMPO heeft jullie besluit doorgerekend. Lees van boven naar beneden: wat er gebeurde, wat het kost en hoe dat komt."
        sub={eindeSub}
      />
      <section className="panel">
        <div className="ph">
          <h2>WAAROM DIT GEBEURDE</h2>
          <span className="live">HERBEREKEND</span>
        </div>
        <p className="big">{outcomeHeadline(res, base)}</p>
      </section>
      <section className="panel">
        <div className="ph">
          <h2>WAT MENSEN KOSTEN</h2>
          <span className="data" style={{ fontSize: 12, color: 'var(--soft)' }}>per halfjaar</span>
        </div>
        <p className="big" style={{ fontSize: 28 }}>
          {bes > 50000
            ? `Jullie besluit bespaart volgende ronde ${eur(bes)} aan HR-kosten.`
            : bes < -50000
              ? `Jullie besluit kost volgende ronde ${eur(-bes)} extra aan HR-kosten.`
              : 'De HR-kosten blijven vrijwel gelijk.'}
        </p>
      </section>
      <section className="panel">
        <div className="ph">
          <h2>WAT BEPAALDE DE UITKOMST?</h2>
        </div>
        <p className="note">Vijf dingen bepaalden hoe jullie besluit uitpakte. Blauw werkte voor jullie, oranje tegen.</p>
        <div className="verdicts">
          {verdicts.map((d) => (
            <div key={d.k} className={`vd${d.good ? ' good' : ''}${d.bad ? ' bad' : ''}`}>
              <span className="k">{d.k}</span>
              <span className="v">{d.v}</span>
              <span className="x">{d.x}</span>
            </div>
          ))}
        </div>
        <details>
          <summary>Voor de nabespreking: zo is het berekend</summary>
          <p>
            Welzijn {Math.round(res.W)} tegenover {Math.round(base.W)} zonder ingreep. Productiviteit nu{' '}
            {Math.round(res.P0)}, volgende ronde {Math.round(res.P1)}. Verzuim volgende ronde{' '}
            {(Math.round(res.verz * 10) / 10).toString().replace('.', ',')}%.
          </p>
        </details>
      </section>
      <div className="q">
        <span className="tag">VRAAG</span>
        <p>{D.q3}</p>
      </div>
      <button
        type="button"
        className="btn gold big"
        onClick={() => dispatch({ type: 'PLAY_FILM', kind: filmKind })}
      >
        {eindeLabel}
      </button>
      <button type="button" className="btn ghost" onClick={() => dispatch({ type: 'TRY_AGAIN' })}>
        Ander besluit proberen
      </button>
    </>
  );
}
