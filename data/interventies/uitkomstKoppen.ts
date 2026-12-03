/**
 * Kopteksten in verleden tijd voor uitkomst (Richard, 3 dec 2026). Val terug op `naam` als ontbreekt.
 */
export const UITKOMST_KOPPEN: Record<string, string> = {
  'a1-1-1': 'Rollen en afspraken kwamen op papier.',
  'a1-1-2': 'Er werd een eerste ploegleider aangewezen en opgeleid.',
  'a1-1-3': 'De pauzeruimte en koffiecorner werden opgeknapt.',
  'a1-1-4': 'Er kwamen flexkrachten voor de piekdrukte.',
  'a1-2-1': 'Er kwam een wekelijks werkoverleg met zeggenschap.',
  'a1-2-2': 'Er kwam een bonus op output.',
  'a1-2-3': 'Er kwam een tweede machine.',
  'a1-2-4': 'Jullie lieten je zien op de vloer.',
  'a2-1-1': 'Er kwam een functiehuis.',
  'a2-1-2': 'Ploegleiders kregen mandaat.',
  'a2-1-3': 'Er kwam een eerste HR-medewerker.',
  'a2-1-4': 'Het bedrijf groeide snel met werving via bureaus.',
  'a2-2-1': 'De OR werd formeel betrokken.',
  'a2-2-2': 'Er kwam een bonus op volume.',
  'a2-2-3': 'Alle mensen kregen opleidingsbudget.',
  'a2-2-4': 'Er kwam een strikt verzuimprotocol.',
  'a3-1-1': 'Afdelingen kregen winstverantwoordelijkheid.',
  'a3-1-2': 'Er kwam een centraal MT-dashboard.',
  'a3-1-3': 'Afdelingsmanagers werden extern geworven.',
  'a3-1-4': 'Er kwam een loopbaanpad voor interne doorgroei.',
  'a3-2-1': 'De reorganisatie ging door, met een sociaal plan.',
  'a3-2-2': 'De fabriek kreeg planningssoftware.',
  'a3-2-3': 'Mensen konden doorstromen tussen afdelingen.',
  'a3-2-4': 'Het MT kreeg een aandelenregeling.',
  'a5-1-1': 'Er kwam een familieraad voor de opvolging.',
  'a5-1-2': 'Er kwam een externe CEO.',
  'a5-1-3': 'Anne-Fleur werd voorbereid op een leidende rol.',
  'a5-1-4': 'Er kwam een transparant archief met afspraken en testamenten.',
  'a5-2-1': 'Waarden en doel werden opnieuw geformuleerd.',
  'a5-2-2': 'Het bedrijf werd verkocht aan een investeerder.',
  'a5-2-3': 'De bureaucratie werd afgeslankt.',
  'a5-2-4': 'De schuur bleef bewaard als leer- en gedenkplek.',
};

export function uitkomstKopVoor(id: string, fallbackNaam?: string): string {
  return UITKOMST_KOPPEN[id] ?? fallbackNaam ?? id;
}