# Patroonbepaling terugblik — controle (bundel 5c)

**Datum:** 3 december 2026  
**Branch:** `feat/instrument-en-correcties`  
**Motor/compute/golden:** niet gewijzigd in dit onderzoek.

## (a) De regel in gewone taal

1. **Per gekozen kaart** (twee per ronde, vier per deel) telt het terugblik welke *kanten* die kaart meeneemt: **mens**, **regels** en/of **resultaat**. Een kaart kan meerdere kanten tegelijk hebben.
2. **Toekenning per kaart** (`src/game/terugblik/interventieKant.ts`):
   - **mens** — verborgen meter *menselijke maat* stijgt op de kaart (`eerlijkheid`/`menselijkeMaat` met positieve delta in `VERBORGEN_DELTA`).
   - **regels** — verborgen meter *eerlijkheid* stijgt.
   - **resultaat** — `productiviteit − verzuim − verloop > 0` op de zichtbare effecten (na omrekening via `ZICHTBAAR_DELTA` / `deltaVerzuimVerloop`). Budget en betrokkenheid tellen **niet** mee.
   - **A4:** vaste lijst per kaart-id in `data/terugblik/kantOverrides.ts` (`DEMO_A4_KANTEN`), niet de interventie-formule.
   - Optionele handmatige lijst per id: `KANT_OVERRIDE` (nu leeg).
3. **Deelpatroon** (`bepaalKant` in `src/game/terugblik/regels.ts`, drempels in `src/game/terugblik/config.ts`):
   - Tel over alle gekozen kaarten hoe vaak elke kant voorkomt (elke kant op een kaart = +1).
   - **Dominant patroon** (mens / regels / resultaat) alleen als de hoogste telling **≥ 3** én **minstens 2 hoger** dan de tweede telling; anders **evenwicht** (eigen observatietekst).
4. **Weergave:** vaste zinnen in `src/game/terugblik/teksten.ts` (`PATROON_TEKSTEN` of `evenwichtObservatie`).

## (b) Kaarttabel — kant(en) en bron

| Deel | id | Kaartnaam | Kant(en) | Bron |
| --- | --- | --- | --- | --- |
| A1 | `a1-1-1` | Rollen en afspraken op papier zetten | regels, resultaat | `interventieKant.ts` (eerl>0, prod−verz−verl>0) |
| A1 | `a1-1-2` | Eerste ploegleider aanwijzen en opleiden | mens, regels, resultaat | `interventieKant.ts` |
| A1 | `a1-1-3` | Pauzeruimte en koffiecorner opknappen | mens, resultaat | `interventieKant.ts` |
| A1 | `a1-1-4` | Flexkrachten inhuren voor piekdrukte | resultaat | `interventieKant.ts` |
| A1 | `a1-2-1` | Wekelijks werkoverleg met zeggenschap | mens, regels | `interventieKant.ts` |
| A1 | `a1-2-2` | Bonus op output | resultaat | `interventieKant.ts` |
| A1 | `a1-2-3` | Tweede machine kopen | resultaat | `interventieKant.ts` |
| A1 | `a1-2-4` | Jullie tonen je: zichtbaar aanwezig op de vloer | mens, regels, resultaat | `interventieKant.ts` |
| A2 | `a2-1-1` | Functiehuis invoeren | regels, resultaat | `interventieKant.ts` |
| A2 | `a2-1-2` | Ploegleiders mandaat geven | mens, regels, resultaat | `interventieKant.ts` |
| A2 | `a2-1-3` | Eerste HR-medewerker aannemen | mens, regels, resultaat | `interventieKant.ts` |
| A2 | `a2-1-4` | Snel groeien met werving via bureaus | resultaat | `interventieKant.ts` |
| A2 | `a2-2-1` | OR formeel betrekken | mens, regels | `interventieKant.ts` |
| A2 | `a2-2-2` | Bonus op volume | resultaat | `interventieKant.ts` |
| A2 | `a2-2-3` | Opleidingsbudget voor alle mensen | mens, regels, resultaat | `interventieKant.ts` |
| A2 | `a2-2-4` | Strikt verzuimprotocol | resultaat | `interventieKant.ts` |
| A3 | `a3-1-1` | Afdelingen eigen winstverantwoordelijkheid | resultaat | `interventieKant.ts` |
| A3 | `a3-1-2` | Centraal MT-dashboard | regels | `interventieKant.ts` |
| A3 | `a3-1-3` | Afdelingsmanagers extern werven | resultaat | `interventieKant.ts` |
| A3 | `a3-1-4` | Loopbaanpad voor interne doorgroei | mens, regels, resultaat | `interventieKant.ts` |
| A3 | `a3-2-1` | Reorganisatie met sociaal plan | mens, regels | `interventieKant.ts` |
| A3 | `a3-2-2` | Planningssoftware voor de fabriek | resultaat | `interventieKant.ts` |
| A3 | `a3-2-3` | Interne mobiliteit tussen afdelingen | mens, regels, resultaat | `interventieKant.ts` |
| A3 | `a3-2-4` | Aandelenregeling voor het MT | resultaat | `interventieKant.ts` |
| A5 | `a5-1-1` | Familieraad voor opvolging | mens, regels | `interventieKant.ts` |
| A5 | `a5-1-2` | Externe CEO aanstellen | resultaat | `interventieKant.ts` |
| A5 | `a5-1-3` | Anne-Fleur voorbereiden op een leidende rol | mens, regels, resultaat | `interventieKant.ts` |
| A5 | `a5-1-4` | Transparant archief met afspraken en testamenten | mens, regels | `interventieKant.ts` |
| A5 | `a5-2-1` | Waarden en doel opnieuw formuleren | mens, regels, resultaat | `interventieKant.ts` |
| A5 | `a5-2-2` | Verkoop aan een investeerder | resultaat | `interventieKant.ts` |
| A5 | `a5-2-3` | Bureaucratie afslanken | mens, regels, resultaat | `interventieKant.ts` |
| A5 | `a5-2-4` | De schuur bewaren als leer- en gedenkplek | mens, regels, resultaat | `interventieKant.ts` |
| A4 | `A` | Vitaliteitsweek | — | `kantOverrides.ts` → `DEMO_A4_KANTEN` |
| A4 | `B` | Aanwezigheidsbonus | regels, resultaat | `kantOverrides.ts` |
| A4 | `C` | Flexkrachten | resultaat | `kantOverrides.ts` |
| A4 | `D` | TEMPO-productienorm begrenzen | mens | `kantOverrides.ts` |
| A4 | `E` | Coaching en extra ploegleider | mens | `kantOverrides.ts` |
| A4 | `F` | Gewetensclausule | mens | `kantOverrides.ts` |
| A4 | `G` | Defensie via TEMPO | resultaat | `kantOverrides.ts` |
| A4 | `H` | Regels schrappen | mens | `kantOverrides.ts` |
| A4 | `I` | Ploegleiders opleiden | mens | `kantOverrides.ts` |
| A4 | `J` | Compliance-afdeling | regels | `kantOverrides.ts` |

Regels per kaart vernieuwen: `npx tsx scripts/patroon-controle-report.ts`.

## (c) Theoretisch mogelijke deelpatronen (2 kaarten × 2 rondes)

Volledige enumeratie van alle paren uit de rondepoules (geen motorwijziging):

| Deel | Mogelijke dominante patronen | **mens** bereikbaar? | **regels** bereikbaar? |
| --- | --- | --- | --- |
| A1 | evenwicht, resultaat | **nee** | **nee** |
| A2 | evenwicht, resultaat | **nee** | **nee** |
| A3 | evenwicht, resultaat | **nee** | **nee** |
| A4 | evenwicht, mens, resultaat | **ja** (o.a. D+E+F+H) | **nee** als dominante kant* |
| A5 | evenwicht, resultaat | **nee** | **nee** |

\*Op A4 kunnen kaarten **regels** als *tag* hebben (B, J), maar geen enkele toegestane 2+2-combinatie levert dominant **regels** — zie `docs/TERUGBLIK-A4-KANTEN.md` en test `engine/__tests__/terugblik.test.ts`.

**Waarom mens/regels zelden dominant op A1–A3/A5:** elke kaart draagt vaak **meerdere** kanten bij. Veel teams combineren zowel **resultaat**-tags (productiviteit/verzuim) als **mens**/**regels** (verborgen meters). Met maximaal vier tellingen is het lastig om één kant ≥3 te krijgen én 2 punten vorsprong; **evenwicht** is frequent. Dominant **resultaat** ontstaat vooral als drie of vier gekozen kaarten een resultaat-tag hebben zonder dat mens of regels even hard meestapelen — precies de rode-draad-seed in A1.

## (d) Opmerkingen bij discutabele kaarten (data ongewijzigd)

| Kaart | Kant in motor | Opmerking |
| --- | --- | --- |
| **Pauzeruimte en koffiecorner opknappen** (`a1-1-3`) | mens + resultaat | Menselijk gebaar (`mm ++`), maar ook resultaat-tag door `verzuim: '--'` (sterk positief op prod−verz−verl). In de rode-draad-seed met machine + flex + zichtbaar telt **resultaat 4 tegen mens 2** → patroon **resultaat**, niet mens. |
| **Jullie tonen je: zichtbaar aanwezig op de vloer** (`a1-2-4`) | mens + regels + resultaat | Draagt aan alle drie kanten bij (`mm`, `eerl`, licht verzuim-effect). Spelers kunnen dit als “menselijke” keuze lezen; in totaltelling helpt de kaart óók resultaat en regels, waardoor een **resultaat**-deelpatroon eerder wint dan puur **mens**. |
| **Strikt verzuimprotocol** (`a2-2-4`) | alleen resultaat | Alleen door productiviteit `+` en effectLater verzuim — geen regels-tag ondanks “protocol” in de naam. Geen bug in data, wel semantisch verrassend naast OR/regels-kaarten. |

**Rode-draad-seed deel 1 (screenshot 16):** kaarten `a1-1-3`, `a1-1-4`, `a1-2-3`, `a1-2-4` → telling `{ mens: 2, regels: 1, resultaat: 4 }` → `resultaat`. Gedrag volgt de drempelregels; het is geen renderfout.

## Conclusie (drie regels)

1. **Bedoeld gedrag van de implementatie:** de observatie “bedrijfsresultaat steunden” op rode-draad A1 volgt de huidige formule (meervoudige kant-tags + drempel 3/2), niet een fout in RodeDraadPhase of de seed.
2. **Inhoudelijk punt voor Richard:** dominante patronen **mens** en **regels** zijn met de huidige kaarttags en spelregel (4 keuzes, drempel 3) in A1–A3 en A5 **niet bereikbaar**; alleen **resultaat**, **evenwicht**, en in A4 ook **mens**. Dat wijkt af van een intuïtie “per deel kan elk patroon”.
3. **Voorstel (geen wijziging doorgevoerd):** na speeltest beslissen: drempels verlagen, **KANT_OVERRIDE** per kaart, resultaat-formule aanscherpen (bijv. pauzeruimte geen resultaat-tag), en/of aparte tags voor docent — zie ook `docs/OPEN-VRAGEN.md` punt 10.