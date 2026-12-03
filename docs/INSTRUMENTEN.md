# Tijdperk-instrumenten (weergave)

Laatste update: **3 december 2026** — budget in geld (onderdeel G).

## Doel

Eén componentfamilie voor de vier meters in **interventie-delen** (A1, A2, A3, A5). Alleen UI: `compute`, budgetmotor, golden en A4 blijven ongewijzigd.

## Gegevensmodel

`InstrumentMeting` (`src/components/instrument/types.ts`):

| Veld | Bron |
| --- | --- |
| `huidig` | `state.results[round]` of startwaarden 50 / 70 / 3% / 4% |
| `vorig` | resultaat ronde 1 of startwaarden |
| `kas` | motor-punten uit `bcalc(…).left` (weergave via `formatBedrag`) |
| `heeftResultaat` | of `results[round]` bestaat |

Verschilregels: drempel 1 (index), 0,1 (percentages); verzuim/verloop: dalen = gunstig; pijl + tekst + `sr-only` “beter/slechter”.

### Muntregel en `PUNT_WAARDE`

In het spel is **één gulden gelijk aan één euro**, en elk budget is een **veelvoud van honderdduizend**. De motor rekent intern in punten; er is **geen wisselkoers**.

| Constante | Waarde | Betekenis |
| --- | --- | --- |
| `PUNT_WAARDE` | `100000` | 1 motor-punt = **100.000** gulden (1984, 1996) of **100.000** euro (2009+) |

Centrale functie: **`formatBedrag(punten, periodKey, variant?)`** in `src/lib/formatBedrag.ts`.

| Periode | Standaard (tekst) | Kasboek (A1-header, A1-kasregel) |
| --- | --- | --- |
| 1984, 1996 | `800.000 gulden` | **`In kas: f 800.000,–`** (kasboek 1984 mag de streep) |
| 2009, 2026, 2036 | `€ 800.000` | **`In kas: € 800.000`** |

Voorbeelden bij budget 8 punten en kosten €/€€/€€€ (3 / 5 / 6 punten in de motor):

- Rondebudget: **`f 800.000,–`** of **`€ 800.000`**
- Kaart €: **`f 300.000,–`** / **`€ 300.000`**
- Kaart €€: **`f 500.000,–`** / **`€ 500.000`**
- Kaart €€€: **`f 600.000,–`** / **`€ 600.000`**
- HUD: **`Budget ronde 1: f 800.000,–`** (interventie, één regel)

### Kostentoelichting op besluitkaarten (A1–A3, A5)

Optioneel veld `kostenToelichting` op `Interventie` (`data/interventies/types.ts`, max. 90 tekens). Alleen weergave in `BesluitPhase`: één regel onder het bedrag, voorvoegsel **Kosten:** , gedempt (` .cardt .kosten-toelichting`). Zit **niet** in motor, export, golden of `rounds.schema`. Zes pilotkaarten in A1/A2; voorstel voor de rest: `docs/KOSTENTOELICHTING-VOORSTEL.md`.

Toegankelijk: `formatBedragToegankelijk` → `800.000 gulden` / `800.000 euro`.

De euro in de echte wereld kwam in 2002; tussen A2 en A3 zit de **symbolische** overgang in het spel. Zo blijven budgetrest en kaartkosten vergelijkbaar tussen de delen.

## Router

`TijdperkInstrument` kiest op `meta.periodKey` / aflevering:

| Periode | Instrument |
| --- | --- |
| 1984 (A1) | `KasboekInstrument` |
| overig interventie | `StandaardInstrument` (2×2 tegels) |

Props: `stand: 'live' | 'ronde'`, optioneel `compact` (mobiel).

### Compact op smalle schermen (≤480 px)

In `instrument-mobile-slot`: één rij met vier meters, label klein boven waarde (min. 20 px), verschil als strip (`instrument-diff__strip`: kort *start* i.p.v. *start van dit deel*). `aria-label` houdt volledige toegankelijke tekst (o.a. „startwaarde van dit deel”). Kasboek-uiterlijk 1984 blijft via periode-CSS.

**Doel TaskBar (stapkaart):** op 360×740 moet de onderrand van `.task` ≤ 700 px (`docs/screens/mobiel/taskbar-y-360.json`; test `engine/__tests__/taskbarY360.test.ts`). Meet na layout-wijziging met `npm run screens:mobiel`.

## Integratie

- **Live:** `GameShell` — zijkolom (breed) of compact boven `main` (`max-width: 1100px`).
- **Ronde:** `UitkomstPhase` — vervangt oude METERS-zin.
- **A4:** `DashboardColumn` met ringen ongewijzigd.

## Nieuw instrument toevoegen

1. Component in `src/components/instrument/`.
2. Branch in `TijdperkInstrument.tsx`.
3. CSS onder `/* Tijdperk-instrument */` in `recept.css` + periode-variabelen via `PeriodThemeScope`.
4. Tests in `instrument.test.tsx`.

## Concept — vijf tijdperken

| Jaar | Widgets (data) | Status fase 1 |
| --- | --- | --- |
| 1984 | kasboek | **KasboekInstrument** |
| 1996 | terminal, meters | Standaard |
| 2009 | spreadsheet | Standaard |
| 2026 | controlekamer (A4 ringen) | n.v.t. interventie |
| 2036 | holding | Standaard |

Kantlijn Lies: `data/instrument/kasboek.ts` (goedkeuring Richard).

Zie ook `docs/MUNTREGEL-VOORSTEL.md` en speluitleg sectie **Budget** in `content/uitleg.ts`.