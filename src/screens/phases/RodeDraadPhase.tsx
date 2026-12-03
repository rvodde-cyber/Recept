import { episodeMeta } from '@data/episodes/meta';
import { useDocentMode } from '../../hooks/useDocentMode';
import { downloadTeamExport } from '../../game/teamExport';
import type { GameAction } from '../../game/gameReducer';
import type { GameUiState } from '../../game/uiTypes';
import { fieldMaxLength } from '../../game/limitsInput';
import {
  RODE_DRAAD_MAX,
  RODE_DRAAD_VRAGEN,
  normalizeRodeDraadAntwoorden,
} from '../../game/rodeDraadAntwoord';
import { loadTerugblikGeschiedenis } from '../../game/terugblik/opslag';
import { patroonTekst } from '../../game/terugblik/teksten';
import { buildKeuzeRegels } from '../../game/terugblik/keuzeWoorden';
import type { TerugblikExportEntry } from '../../game/terugblik/types';

function keuzesVoorDeel(d: TerugblikExportEntry, liveEp5: GameUiState | null): string[] {
  if (d.keuzeRegels?.length) return d.keuzeRegels;
  if (liveEp5 && liveEp5.episode === d.episode) return buildKeuzeRegels(liveEp5);
  return [];
}

export function RodeDraadPhase({ state, dispatch }: { state: GameUiState; dispatch: (a: GameAction) => void }) {
  const docent = useDocentMode();
  const delen = loadTerugblikGeschiedenis();
  const antwoorden = normalizeRodeDraadAntwoorden(state.rodeDraadAntwoorden);

  return (
    <div className="wrap rodedraad" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <section className="panel">
        <div className="ph">
          <h2>RODE DRAAD</h2>
          <span className="live">NA DEEL 5</span>
        </div>
        <p className="body">
          Een spiegel op jullie keuzes over de delen heen. Geen ranglijst en geen oordeel — alleen wat jullie speelden
          en wat opviel.
        </p>
        {docent ? (
          <button type="button" className="btn ghost" onClick={() => downloadTeamExport(state)}>
            Exporteer keuzeketen (JSON)
          </button>
        ) : null}
      </section>

      {delen.map((d) => {
        const meta = episodeMeta(d.episode);
        const patroon = patroonTekst(d.kant, d.tellingen);
        const keuzes = keuzesVoorDeel(d, state);
        return (
          <section key={d.episode} className="panel rodedraad-deel">
            <div className="ph">
              <h3>
                Deel {d.episode}: {meta.titel}
              </h3>
              <span className="data">{meta.jaar}</span>
            </div>
            {keuzes.length ? (
              <ul className="note rodedraad-keuzes">
                {keuzes.map((line) => (
                  <li key={line.slice(0, 64)}>{line}</li>
                ))}
              </ul>
            ) : (
              <p className="note">Geen keuzes bewaard voor dit deel op dit apparaat.</p>
            )}
            <p className="body rodedraad-patroon">{patroon.observatie}</p>
          </section>
        );
      })}

      {delen.length === 0 ? (
        <section className="panel">
          <p className="note">Er zijn nog geen afgeronde delen bewaard op dit apparaat.</p>
        </section>
      ) : null}

      {RODE_DRAAD_VRAGEN.map((vraag, index) => (
        <div className="q rodedraad-vraag invul-blok" key={vraag.slice(0, 48)}>
          <span className="tag">VRAAG</span>
          <div className="invul-blok-inhoud">
            <p className="invul-vraag-tekst">{vraag}</p>
            <label className="lab" htmlFor={`rodedraad-antwoord-${index}`}>
              Jullie antwoord (mag leeg blijven)
            </label>
            <textarea
            id={`rodedraad-antwoord-${index}`}
            className="inp inp-compact intro-eigen-tekst invul-veld"
            rows={3}
            maxLength={fieldMaxLength(RODE_DRAAD_MAX, antwoorden[index] ?? '')}
            value={antwoorden[index] ?? ''}
            autoComplete="off"
            onChange={(e) =>
              dispatch({ type: 'SET_RODE_DRAAD_ANTWOORD', index, value: e.target.value })
            }
          />
          </div>
        </div>
      ))}

      {docent ? (
        <section className="panel docent-only">
          <p className="glosh">DOCENT — RODE DRAAD</p>
          <dl className="chain">
            {RODE_DRAAD_VRAGEN.map((v, i) => (
              <EdgeFragment key={v} vraag={v} antwoord={antwoorden[i] ?? ''} />
            ))}
          </dl>
        </section>
      ) : null}

      <button type="button" className="btn gold big" onClick={() => dispatch({ type: 'EXIT_TO_HOME' })}>
        Afronden
      </button>
    </div>
  );
}

function EdgeFragment({ vraag, antwoord }: { vraag: string; antwoord: string }) {
  return (
    <>
      <dt>{vraag}</dt>
      <dd>{antwoord.trim() || '—'}</dd>
    </>
  );
}