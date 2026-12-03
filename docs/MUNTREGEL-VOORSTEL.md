# Voorstel — muntregel in uitleg en docentenmateriaal

**Voorgestelde regel (één zin):**

> In het spel is één gulden gelijk aan één euro, en elk budget is een veelvoud van honderdduizend. Zo blijven de bedragen vergelijkbaar tussen de delen.

## Waar plaatsen

| Medium | Locatie | Opmerking |
| --- | --- | --- |
| Speluitleg (app) | `content/uitleg.ts`, sectie `budget`, eerste alinea | **Geplaatst** (dec 2026, via `content/muntregel.ts`). |
| Docentenhandleiding | `docs/` (nog geen aparte handleiding) — nieuw kort bestand `docs/DOCENT.md` of bestaande `docs/DEPLOY.md` § testers | Bij uitleg over punten en kasboek. |
| Deel 3 intro | `data/episodes/introUiCopy.ts` (carry-regels ronde 1) | **Geplaatst** — zelfde zin als in speluitleg. |

## Wat níet wijzigen

- Verhalende teksten (gesprekskaarten, cold open, dialogs met “gulden” in het jaar).
- A4-demo: `eur()` / `kostEur()` voor echte euro-bedragen in de volledige motor (andere schaal).
- Kaartcategorieën `€` / `€€` / `€€€` (kosten **categorie**, geen bedrag).