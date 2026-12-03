export type MeterSleutel = 'productiviteit' | 'betrokkenheid' | 'verzuim' | 'verloop';

const DREMPEL: Record<MeterSleutel, number> = {
  productiviteit: 1,
  betrokkenheid: 1,
  verzuim: 0.1,
  verloop: 0.1,
};

const LABELS: Record<MeterSleutel, string> = {
  productiviteit: 'productiviteit',
  betrokkenheid: 'betrokkenheid',
  verzuim: 'verzuim',
  verloop: 'verloop',
};

export interface VerschilInfo {
  richting: 'omhoog' | 'omlaag' | 'gelijk';
  delta: number;
  zichtbaar: string;
  toegankelijk: string;
  gunstig: boolean | null;
}

function isPercentage(key: MeterSleutel): boolean {
  return key === 'verzuim' || key === 'verloop';
}

function formatDelta(key: MeterSleutel, delta: number): string {
  const d = Math.round(delta * 10) / 10;
  const abs = Math.abs(d);
  if (isPercentage(key)) {
    const s = abs.toString().replace('.', ',');
    return `${d > 0 ? '+' : '−'}${s}`;
  }
  return `${d > 0 ? '+' : '−'}${Math.round(abs)}`;
}

export function berekenVerschil(
  key: MeterSleutel,
  huidig: number,
  vorig: number,
  vergelijkLabel: string,
): VerschilInfo {
  const delta = huidig - vorig;
  const drempel = DREMPEL[key];
  if (Math.abs(delta) < drempel) {
    return {
      richting: 'gelijk',
      delta: 0,
      zichtbaar: `≈ gelijk ${vergelijkLabel}`,
      toegankelijk: `${LABELS[key]} ongeveer gelijk ${vergelijkLabel}`,
      gunstig: null,
    };
  }
  const omhoog = delta > 0;
  const richting = omhoog ? 'omhoog' : 'omlaag';
  const pijl = omhoog ? '▲' : '▼';
  const gunstig = isPercentage(key) ? !omhoog : omhoog;
  const fmt = formatDelta(key, delta);
  const eenheid = isPercentage(key) ? '' : '';
  const vergelijkKort = vergelijkLabel.replace(/^sinds /, '');
  const richtingWoord = isPercentage(key)
    ? gunstig
      ? 'lager'
      : 'hoger'
    : gunstig
      ? 'hoger'
      : 'lager';
  return {
    richting,
    delta,
    zichtbaar: `${pijl} ${fmt}${eenheid} ${vergelijkLabel}`,
    toegankelijk: `${LABELS[key]} ${fmt.replace('−', '')} ${richtingWoord} dan ${vergelijkKort}`,
    gunstig,
  };
}

/** Compacte strip ≤480 px: kort zichtbaar, volledige tekst blijft in toegankelijk. */
export function verschilStripZichtbaar(info: VerschilInfo): { line: string; sub?: string } {
  if (info.zichtbaar === 'start van dit deel') {
    return { line: 'start' };
  }
  if (info.zichtbaar.startsWith('≈ gelijk')) {
    const sub = info.zichtbaar.replace(/^≈ gelijk\s+/, '');
    return { line: '≈', sub };
  }
  const parts = info.zichtbaar.split(/\s+/);
  const pijl = parts[0];
  if (pijl !== '▲' && pijl !== '▼') return { line: info.zichtbaar };
  const delta = parts[1] ?? '';
  const rest = info.zichtbaar.slice(pijl.length + delta.length + 2).trim();
  let sub = rest.replace(/^sinds\s+/, '');
  if (sub === 'start van dit deel') sub = 'start';
  if (sub === 'vorige ronde') sub = 'vorige ronde';
  return { line: `${pijl} ${delta}`, sub: sub || undefined };
}

export function startVanDitDeelTekst(): VerschilInfo {
  return {
    richting: 'gelijk',
    delta: 0,
    zichtbaar: 'start van dit deel',
    toegankelijk: 'startwaarde van dit deel',
    gunstig: null,
  };
}

export function vergelijkLabel(vergelijkMet: 'start' | 'vorige-ronde'): string {
  return vergelijkMet === 'vorige-ronde' ? 'sinds vorige ronde' : 'sinds start van dit deel';
}