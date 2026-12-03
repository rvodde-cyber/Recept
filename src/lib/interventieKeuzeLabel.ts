const LETTERS_RONDE_1 = ['A', 'B', 'C', 'D'] as const;
const LETTERS_RONDE_2 = ['E', 'F', 'G', 'H'] as const;

/** Zichtbare label op keuzekaart (interventie A1–A3, A5). */
export function interventieKeuzeLabel(ronde: 1 | 2, indexInRonde: number): string {
  const letters = ronde === 1 ? LETTERS_RONDE_1 : LETTERS_RONDE_2;
  const letter = letters[indexInRonde];
  return letter ? `Keuze ${letter}` : 'Keuze';
}

export function interventieKeuzeIndex(_ronde: 1 | 2, cardId: string, cardIdsInOrder: readonly string[]): number {
  return cardIdsInOrder.indexOf(cardId);
}