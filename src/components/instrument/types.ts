import type { PeriodKey } from '../../../themes/periods';

export type InstrumentStand = 'live' | 'ronde';

export interface MeterWaarden {
  productiviteit: number;
  betrokkenheid: number;
  verzuim: number;
  verloop: number;
}

export interface InstrumentKas {
  punten: number;
}

export interface InstrumentMeting {
  ronde: 1 | 2;
  heeftResultaat: boolean;
  huidig: MeterWaarden;
  vorig: MeterWaarden | null;
  vergelijkMet: 'start' | 'vorige-ronde';
  kas: InstrumentKas | null;
  periodKey: PeriodKey;
}