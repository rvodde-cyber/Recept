import type { DilemmaKeuze } from '@data/dilemmas/ep4-piotr';
import type { OpvolgingKeuze } from '@data/opvolging';
import type { EpisodeId } from '@data/episodes/meta';
import type { ComputeResult } from '@engine/types';
import type { InterventieMeterState } from '@engine/interventieCompute';
import type { GesprekskaartExportEntry } from '@data/schemas/gesprekskaart.schema';
import type { BerichtDef, ChatChannel } from '@data/berichten';

export type Phase =
  | 'trailer'
  | 'intro'
  | 'cold'
  | 'onderzoek'
  | 'besluit'
  | 'argument'
  | 'gesprek'
  | 'uitkomst'
  | 'scan'
  | 'tussen'
  | 'voorspel'
  | 'opvolging'
  | 'pauze'
  | 'hulpvraag'
  | 'terugblik'
  | 'nabespreking'
  | 'rodedraad';

export type FilmKind = 'trailer-r1' | 'trailer-r2' | 'slot-r1' | 'finale';

export interface RoundUiState {
  acties: string[];
  verm: string | null;
  pilot: 'pilot' | 'zelf' | null;
  cards: string[];
  spoken: string[];
  w: [string, string, string];
  mot: string;
  argument: string;
  tegenargument: string;
  minOn: boolean;
  min: string;
  bud: Record<string, number>;
  coldSub: number;
  trailerDone: boolean;
  /** Tijdstempel (ms) wanneer de openingscène is gestart; null = briefing nog niet gedaan. */
  sceneGestartOp: number | null;
  reacted: boolean;
}

export interface DilemmaState {
  choice: DilemmaKeuze | null;
  text: string;
  done: boolean;
}

export interface HiddenMetersState {
  menselijkeMaat: number;
  eerlijkheid: number;
  logMm: string[];
  logEer: string[];
}

export interface GameUiState {
  v: number;
  episode: EpisodeId;
  opvolging: OpvolgingKeuze | null;
  /** Conceptinterventies gekozen (docent/export); ids zoals ep1-A */
  conceptLog: string[];
  playerName: string;
  team: string;
  round: 1 | 2;
  phase: Phase;
  rounds: Record<1 | 2, RoundUiState>;
  results: Partial<Record<1 | 2, ComputeResult>>;
  tLeft: number;
  timerOn: boolean;
  chatTab: ChatChannel;
  inbox: string[];
  msgText: Record<string, string>;
  msgTimes: Record<string, string>;
  read: Record<string, boolean>;
  typingId: string | null;
  /** Extra berichten (reacties, dilemma-groep) */
  dynamicBerichten: Record<string, BerichtDef>;
  deliveredPhases: Record<string, true>;
  pendingReacties: boolean;
  dilemma: DilemmaState;
  hidden: HiddenMetersState;
  /**
   * Verborgen meters bij start van dit deel. `null` = onbekend (oude save zonder veld).
   * Geen richtingstekst op het teamscherm als dit ontbreekt.
   */
  hiddenBeginDeel: { menselijkeMaat: number; eerlijkheid: number } | null;
  /** Voortgang zichtbare/verborgen meters in interventiemotor (per aflevering) */
  interventieMeters: InterventieMeterState | null;
  /** Tijdgeest-geluid (optioneel); standaard uit */
  tijdgeestGeluidAan: boolean;
  /** Afleveringstrailer (vóór intro) eenmalig gezien per deel */
  trailerGezien: Partial<Record<EpisodeId, boolean>>;
  filmKind: FilmKind | null;
  gok: string | null;
  /** Optioneel eigen antwoord op het INTRO-scherm (pauzekaart) */
  introEigenTekst: string;
  /** Optionele antwoorden op tafelvragen tussenkaart (na ronde 1) */
  tussenTafelAntwoorden: string[];
  /** Teamgesprekken (ronde 1) voor docent/export */
  gesprekskaarten: GesprekskaartExportEntry[];
  /** Onderwijs-hulpvraag na pauzekaart */
  hulpvraag: { id: string; getoond: boolean } | null;
  /** Antwoorden scherm Rode draad (na deel 5) */
  rodeDraadAntwoorden: string[];
}

export type BerichtFaseKey = `${1 | 2}-onderzoek` | `${1 | 2}-besluit`;
