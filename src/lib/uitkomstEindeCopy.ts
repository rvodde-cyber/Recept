/** Knop- en hulpteksten op het uitkomstscherm — afhankelijk van laatste ronde of niet. */

export function isLaatsteRondeUitkomst(round: 1 | 2, roundCount: 1 | 2): boolean {
  return round >= roundCount;
}

export function uitkomstEindeKnopLabel(round: 1 | 2, roundCount: 1 | 2): string {
  if (isLaatsteRondeUitkomst(round, roundCount)) {
    return 'Einde van dit deel';
  }
  return `Einde van ronde ${round}`;
}

export function uitkomstEindeTaskBarSub(round: 1 | 2, roundCount: 1 | 2): string {
  const knop = uitkomstEindeKnopLabel(round, roundCount);
  if (isLaatsteRondeUitkomst(round, roundCount)) {
    return `Klaar met dit deel? Druk op “${knop}”.`;
  }
  return `Klaar met deze ronde? Druk op “${knop}”.`;
}

export function uitkomstFilmKind(round: 1 | 2, roundCount: 1 | 2): 'slot-r1' | 'finale' {
  if (round < roundCount) return 'slot-r1';
  return 'finale';
}