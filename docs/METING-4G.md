# Meting mobiel — trage en snelle 4G

**Datum:** 3 december 2026  
**Build:** `npm run build` + `npm run preview` (http://localhost:4173)  
**Viewport:** 360 × 740 px, deviceScaleFactor 2  
**Browser:** Chromium (Playwright 1.49.1, eenmalig in `scripts/.meting-pkg/`)  
**Herhalingen:** 3 per profiel; waarden hieronder = **mediaan**  
**A11y:** `prefers-reduced-motion: reduce` (handmatige cold-open-flow voor reproduceerbare doorloop)

## Netwerk (CDP Network.emulateNetworkConditions + CPU-throttle)

| Profiel | Download | Upload | Latency | CPU |
| --- | --- | --- | --- | --- |
| Trage 4G | 1,6 Mbps | 0,75 Mbps | 150 ms | ×4 |
| Snelle 4G | 9 Mbps | 4,5 Mbps | 85 ms | ×1 |

## Meetpunten (aflevering 1)

| # | Meetpunt | Trage 4G (mediaan) | Snelle 4G (mediaan) |
| --- | --- | --- | --- |
| 1 | Landingspagina zichtbaar (`h1.landing-title`) | 1.55 s (1549 ms) | 0.44 s (439 ms) |
| 2 | Bytes over de draad tot dat moment (encoded, alleen eerste load) | 175.8 KB | 175.8 KB |
| 3 | Start aflevering 1 → eerste trailerbeeld of poster | 0.19 s (188 ms) | 0.07 s (65 ms) |
| 4 | Overslaan → introscherm zichtbaar | 0.11 s (113 ms) | 0.05 s (52 ms) |
| 5 | Cold-open overslaan → eerste interventiekaart (besluit) | 0.66 s (661 ms) | 0.29 s (294 ms) |

*Meetpunt 5 omvat bewuste taps (cold-briefing, ronde-trailer overslaan via “Naar de scène”, Stop, minimaal onderzoek). Het is geen puur passieve laadtijd.*

## Ruwe runs

### Trage 4G

```json
[
  {
    "landingMs": 1549,
    "transferBytes": 179982,
    "trailerVisibleMs": 188,
    "introMs": 136,
    "keuzeMs": 716
  },
  {
    "landingMs": 1632,
    "transferBytes": 179982,
    "trailerVisibleMs": 200,
    "introMs": 108,
    "keuzeMs": 661
  },
  {
    "landingMs": 1535,
    "transferBytes": 179982,
    "trailerVisibleMs": 186,
    "introMs": 113,
    "keuzeMs": 644
  }
]
```

### Snelle 4G

```json
[
  {
    "landingMs": 445,
    "transferBytes": 179982,
    "trailerVisibleMs": 61,
    "introMs": 53,
    "keuzeMs": 292
  },
  {
    "landingMs": 427,
    "transferBytes": 179982,
    "trailerVisibleMs": 65,
    "introMs": 52,
    "keuzeMs": 294
  },
  {
    "landingMs": 439,
    "transferBytes": 179982,
    "trailerVisibleMs": 65,
    "introMs": 51,
    "keuzeMs": 295
  }
]
```

## Limiet-voorstellen (jongeren / 360 px)

| Norm | Doel | Trage 4G nu |
| --- | --- | --- |
| Landingspagina bruikbaar | ≤ ~3 s tot titel zichtbaar | **haalt norm** (1.55 s (1549 ms)) |
| Geen leeg scherm trailer | ≤ ~2 s zonder UI | **haalt norm** (poster + Overslaan direct; eerste beeld ~0.19 s (188 ms)) |
| Eerste interactieve stap na start | monitoren; geen harde norm | 0.66 s (661 ms) tot besluitkaart |

Aanbevolen vervolg: asset-splitting / lazy fonts perioden pas na trailer; `index-*.js` nog ~529 KB (build-log).

## Screenshots (360 px)

| Bestand | Scherm |
| --- | --- |
| `docs/screens/mobiel/01-landingspagina.png` | Start |
| `docs/screens/mobiel/02-trailer-laadstand.png` | Trailer (poster of eerste shot) |
| `docs/screens/mobiel/03-introscherm.png` | Intro na Overslaan |
| `docs/screens/mobiel/04-onderzoek-kasboek.png` | Onderzoek + instrument/kasboek in shell |
| `docs/screens/mobiel/05-eerste-keuze.png` | Besluit, eerste kaarten |

## 360 px — overlappinge / afkap (visuele check 3 december 2026)

- **Landingspagina:** afleveringskaarten stapelen netjes; geen horizontale scroll.
- **Trailer-laadstand:** RECEPT + titelkaart binnen viewport; Overslaan rechtsboven vrij.
- **Intro:** tekstkolom leesbaar; geen horizontale overflow.
- **Onderzoek / kasboek:** instrumenttegels wrapt; rondebalk in shell kan op smalle breedte drukken — labels kort houden (zie `docs/INSTRUMENTEN.md`).
- **Besluit:** kaarten onder elkaar; geen tekstafkap op kaarttitels in A1-set.

## Cache-headers (build)

`public/_headers` → gekopieerd naar `dist/_headers`:

- `/assets/*` → `Cache-Control: public, max-age=31536000, immutable`
- `/beelden/*` → `Cache-Control: public, max-age=604800`
- `/*` veiligheidsheaders ongewijzigd; `index.html` zonder lange cache (geen aparte regel).

Cloudflare Pages: respecteert `_headers` in de publish-map; cache voor hashed assets valt grotendeels samen met CF’s standaard, expliciete regels maken gedrag voorspelbaar op andere hosts.

## Lettertypes

Bundelde @fontsource-bestanden bevatten `font-display: swap` (poster-pack + periodes); geen extra import-wijziging nodig.

## Reproductie

```bash
npm run build && npm run preview
# andere terminal:
$env:METING_RUNS=3; node scripts/.meting-pkg/run.mjs
node scripts/schrijf-meting-doc.mjs
```
