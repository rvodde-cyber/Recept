import { liesOpmerkingBetrokkenheid } from '@data/instrument/kasboek';
import { formatBedrag } from '../../lib/format';
import { formatIndex, pctKomma } from './formatMeter';
import type { InstrumentMeting, InstrumentStand } from './types';
import {
  berekenVerschil,
  startVanDitDeelTekst,
  vergelijkLabel,
  type MeterSleutel,
} from './verschil';
import { VerschilRegel } from './VerschilRegel';

type Rij = {
  sleutel: MeterSleutel;
  kop: string;
  isPct: boolean;
  waarde: (m: InstrumentMeting['huidig']) => number;
  format: (n: number) => string;
};

const RIJEN: Rij[] = [
  { sleutel: 'productiviteit', kop: 'Productie', isPct: false, waarde: (m) => m.productiviteit, format: formatIndex },
  { sleutel: 'betrokkenheid', kop: 'Betrokkenheid', isPct: false, waarde: (m) => m.betrokkenheid, format: formatIndex },
  { sleutel: 'verzuim', kop: 'Verzuim', isPct: true, waarde: (m) => m.verzuim, format: pctKomma },
  { sleutel: 'verloop', kop: 'Verloop', isPct: true, waarde: (m) => m.verloop, format: pctKomma },
];

function diffVoor(meting: InstrumentMeting, rij: Rij) {
  const h = rij.waarde(meting.huidig);
  if (!meting.heeftResultaat) return startVanDitDeelTekst();
  const v = meting.vorig ? rij.waarde(meting.vorig) : h;
  return berekenVerschil(rij.sleutel, h, v, vergelijkLabel(meting.vergelijkMet));
}

export function KasboekInstrument({
  meting,
  stand,
  compact,
}: {
  meting: InstrumentMeting;
  stand: InstrumentStand;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="instrument instrument--compact instrument--kasboek" data-stand={stand}>
        <ul className="instrument-compact-rij instrument-compact-rij--1col">
          {RIJEN.map((rij) => {
            const h = rij.waarde(meting.huidig);
            const diff = diffVoor(meting, rij);
            return (
              <li key={rij.kop} role="group" aria-label={`${rij.kop} ${rij.format(h)}`}>
                <span className="instrument-compact-label">{rij.kop}</span>
                <span className="instrument-compact-waarde instrument-value">{rij.format(h)}</span>
                <VerschilRegel info={diff} />
              </li>
            );
          })}
        </ul>
        {meting.kas ? (
          <p className="instrument-kas">
            In kas: {formatBedrag(meting.kas.punten, meting.periodKey, 'kasboek')}
          </p>
        ) : null}
      </div>
    );
  }

  const lies = liesOpmerkingBetrokkenheid(meting.huidig.betrokkenheid);

  return (
    <div className="instrument instrument--kasboek" data-stand={stand}>
      <div className="kasboek-blad">
        <div className="kasboek-grid-kop" aria-hidden="true">
          <span>Post</span>
          <span>Waarde</span>
          <span>Verschil</span>
        </div>
        {RIJEN.map((rij) => {
          const h = rij.waarde(meting.huidig);
          const oud = meting.vorig ? rij.waarde(meting.vorig) : null;
          const diff = diffVoor(meting, rij);
          const rondeModus = stand === 'ronde' && meting.heeftResultaat && oud !== null && oud !== h;
          return (
            <div key={rij.kop} className="kasboek-rij" role="group" aria-label={`${rij.kop} ${rij.format(h)}`}>
              <span className="kasboek-kop">{rij.kop}</span>
              <div className="kasboek-waarden">
                {rondeModus ? (
                  <>
                    <span className="kasboek-oud instrument-value">{rij.format(oud)}</span>
                    <span className="kasboek-nieuw instrument-value">{rij.format(h)}</span>
                  </>
                ) : (
                  <span className="kasboek-nieuw instrument-value">{rij.format(h)}</span>
                )}
              </div>
              <div className="kasboek-diff">
                <VerschilRegel info={diff} />
              </div>
              {rij.sleutel === 'betrokkenheid' ? (
                <p className="kasboek-kantlijn" aria-label={`Kantlijn Lies: ${lies}`}>
                  {lies}
                </p>
              ) : null}
            </div>
          );
        })}
        {meting.kas ? (
          <div className="kasboek-rij kasboek-rij--kas">
            <span className="kasboek-kop">In kas</span>
            <p className="kasboek-kasbedrag instrument-value">
              {formatBedrag(meting.kas.punten, meting.periodKey, 'kasboek')}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}