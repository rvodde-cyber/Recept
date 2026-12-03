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

type TegelConfig = {
  sleutel: MeterSleutel;
  label: string;
  eenheid: string;
  maxBar: number;
  isPct: boolean;
  waarde: (m: InstrumentMeting['huidig']) => number;
  format: (n: number) => string;
};

const TEGELS: TegelConfig[] = [
  {
    sleutel: 'productiviteit',
    label: 'Productiviteit',
    eenheid: 'index',
    maxBar: 100,
    isPct: false,
    waarde: (m) => m.productiviteit,
    format: formatIndex,
  },
  {
    sleutel: 'betrokkenheid',
    label: 'Betrokkenheid',
    eenheid: 'index',
    maxBar: 100,
    isPct: false,
    waarde: (m) => m.betrokkenheid,
    format: formatIndex,
  },
  {
    sleutel: 'verzuim',
    label: 'Verzuim',
    eenheid: '',
    maxBar: 15,
    isPct: true,
    waarde: (m) => m.verzuim,
    format: pctKomma,
  },
  {
    sleutel: 'verloop',
    label: 'Verloop',
    eenheid: '',
    maxBar: 15,
    isPct: true,
    waarde: (m) => m.verloop,
    format: pctKomma,
  },
];

function verschilVoorTegel(meting: InstrumentMeting, cfg: TegelConfig) {
  const h = cfg.waarde(meting.huidig);
  if (!meting.heeftResultaat) {
    return startVanDitDeelTekst();
  }
  const vorig = meting.vorig ? cfg.waarde(meting.vorig) : cfg.waarde(meting.huidig);
  return berekenVerschil(cfg.sleutel, h, vorig, vergelijkLabel(meting.vergelijkMet));
}

function ariaTegel(cfg: TegelConfig, meting: InstrumentMeting) {
  const h = cfg.waarde(meting.huidig);
  const diff = verschilVoorTegel(meting, cfg);
  const waarde = cfg.format(h);
  if (!meting.heeftResultaat) {
    return `${cfg.label} ${waarde}${cfg.isPct ? '' : ' van 100'}, ${diff.toegankelijk}`;
  }
  return `${cfg.label} ${waarde}${cfg.isPct ? '' : ' van 100'}, ${diff.toegankelijk}`;
}

export function StandaardInstrument({
  meting,
  stand,
  compact,
}: {
  meting: InstrumentMeting;
  stand: InstrumentStand;
  compact?: boolean;
}) {
  const kasTekst =
    meting.kas != null
      ? `In kas: ${formatBedrag(meting.kas.punten, meting.periodKey)}`
      : null;

  if (compact) {
    return (
      <div className="instrument instrument--compact" data-stand={stand}>
        <ul className="instrument-compact-rij">
          {TEGELS.map((cfg) => {
            const h = cfg.waarde(meting.huidig);
            const diff = verschilVoorTegel(meting, cfg);
            return (
              <li key={cfg.sleutel} role="group" aria-label={ariaTegel(cfg, meting)}>
                <span className="instrument-compact-label">{cfg.label}</span>
                <span className="instrument-compact-waarde instrument-value">{cfg.format(h)}</span>
                <VerschilRegel info={diff} />
              </li>
            );
          })}
        </ul>
        {kasTekst ? <p className="instrument-kas">{kasTekst}</p> : null}
      </div>
    );
  }

  return (
    <div className="instrument instrument--standaard" data-stand={stand}>
      <div className="instrument-tegels">
        {TEGELS.map((cfg) => {
          const h = cfg.waarde(meting.huidig);
          const diff = verschilVoorTegel(meting, cfg);
          const bar = Math.min(100, Math.round((h / cfg.maxBar) * 100));
          return (
            <div key={cfg.sleutel} className="instrument-tegel" role="group" aria-label={ariaTegel(cfg, meting)}>
              <span className="instrument-tegel-label">{cfg.label}</span>
              <div className="instrument-tegel-waarde-rij">
                <span className="instrument-tegel-waarde instrument-value">{cfg.format(h)}</span>
                {!cfg.isPct ? <span className="instrument-tegel-eenheid">index</span> : null}
              </div>
              <div className="instrument-balk" aria-hidden="true">
                <span className="instrument-balk-vulling" style={{ width: `${bar}%` }} />
              </div>
              <VerschilRegel info={diff} />
            </div>
          );
        })}
      </div>
      {kasTekst ? <p className="instrument-kas">{kasTekst}</p> : null}
    </div>
  );
}