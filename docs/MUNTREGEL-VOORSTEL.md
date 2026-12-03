# Voorstel — muntregel in uitleg en docentenmateriaal

**Voorgestelde regel (één zin):**

> In het spel is één gulden gelijk aan één euro, en elk budget is een veelvoud van duizend. Zo blijven de bedragen vergelijkbaar tussen de delen.

## Waar plaatsen

| Medium | Locatie | Opmerking |
| --- | --- | --- |
| Speluitleg (app) | `content/uitleg.ts`, sectie `budget`, eerste alinea | **Geplaatst** (dec 2026, budgetsectie). |
| Docentenhandleiding | `docs/` (nog geen aparte handleiding) — nieuw kort bestand `docs/DOCENT.md` of bestaande `docs/DEPLOY.md` § testers | Bij uitleg over punten en kasboek. |
| Deel 3 intro | `src/screens/phases/IntroPhase.tsx` (A3-specifieke copy) | **Niet aanpassen** in deze fase; eventueel later in algemene spelregels, niet in verhaalintro. |

## Wat níet wijzigen

- Verhalende teksten (gesprekskaarten, cold open, dialogs met “gulden” in het jaar).
- A4-demo: `eur()` / `kostEur()` voor echte euro-bedragen in de volledige motor (andere schaal).
- Kaartcategorieën `€` / `€€` / `€€€` (kosten **categorie**, geen bedrag).