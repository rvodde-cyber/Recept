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
| 1 | Landingspagina zichtbaar (`h1.landing-title`) | 1.57 s (1566 ms) | 0.45 s (445 ms) |
| 2 | Bytes over de draad tot dat moment (encoded, alleen eerste load) | 177.8 KB | 177.8 KB |
| 3a | Start aflevering 1 → poster zichtbaar (titelkaart + Overslaan) | 0.20 s (205 ms) | 0.09 s (86 ms) |
| 3b | Start aflevering 1 → eerste trailerbeeld gedecodeerd | 2.33 s (2329 ms) | 0.51 s (511 ms) |
| 3c | Bytes trailer-tijdlijn tot eerste beeld gedecodeerd | 522.6 KB | 512.3 KB |
| 4 | Overslaan → introscherm zichtbaar | 0.25 s (250 ms) | 0.06 s (59 ms) |
| 5 | Cold-open overslaan → eerste interventiekaart (besluit) | 1.19 s (1188 ms) | 0.33 s (331 ms) |

*Meetpunt 5 omvat bewuste taps (cold-briefing, ronde-trailer overslaan via “Naar de scène”, Stop, minimaal onderzoek). Het is geen puur passieve laadtijd.*

## Ruwe runs

### Trage 4G

```json
[
  {
    "landingMs": 1613,
    "transferBytes": 182045,
    "menuBgMs": 19,
    "cacheLandingMs": 472,
    "trailerVisibleMs": 220,
    "trailerPosterMs": 220,
    "trailerImgDecodedMs": 2260,
    "trailerEncodedBytes": 530631,
    "introMs": 332,
    "keuzeMs": 1454,
    "episodeCardIndex": 0
  },
  {
    "landingMs": 1566,
    "transferBytes": 182045,
    "menuBgMs": 18,
    "cacheLandingMs": 483,
    "trailerVisibleMs": 205,
    "trailerPosterMs": 205,
    "trailerImgDecodedMs": 2329,
    "trailerEncodedBytes": 538131,
    "introMs": 250,
    "keuzeMs": 1109,
    "episodeCardIndex": 0
  },
  {
    "landingMs": 1555,
    "transferBytes": 182045,
    "menuBgMs": 16,
    "cacheLandingMs": 466,
    "trailerVisibleMs": 176,
    "trailerPosterMs": 176,
    "trailerImgDecodedMs": 2335,
    "trailerEncodedBytes": 535131,
    "introMs": 192,
    "keuzeMs": 1188,
    "episodeCardIndex": 0
  }
]
```

### Snelle 4G

```json
[
  {
    "landingMs": 443,
    "transferBytes": 182045,
    "menuBgMs": 7,
    "cacheLandingMs": 237,
    "trailerVisibleMs": 61,
    "trailerPosterMs": 61,
    "trailerImgDecodedMs": 534,
    "trailerEncodedBytes": 524631,
    "introMs": 59,
    "keuzeMs": 380,
    "episodeCardIndex": 0
  },
  {
    "landingMs": 463,
    "transferBytes": 182045,
    "menuBgMs": 9,
    "cacheLandingMs": 240,
    "trailerVisibleMs": 86,
    "trailerPosterMs": 86,
    "trailerImgDecodedMs": 510,
    "trailerEncodedBytes": 521631,
    "introMs": 60,
    "keuzeMs": 331,
    "episodeCardIndex": 0
  },
  {
    "landingMs": 445,
    "transferBytes": 182045,
    "menuBgMs": 8,
    "cacheLandingMs": 234,
    "trailerVisibleMs": 86,
    "trailerPosterMs": 86,
    "trailerImgDecodedMs": 511,
    "trailerEncodedBytes": 536631,
    "introMs": 56,
    "keuzeMs": 302,
    "episodeCardIndex": 0
  }
]
```

## Limiet-voorstellen (jongeren / 360 px)

| Norm | Doel | Trage 4G nu |
| --- | --- | --- |
| Landingspagina bruikbaar | ≤ ~3 s tot titel zichtbaar | **haalt norm** (1.57 s (1566 ms)) |
| Geen leeg scherm trailer (poster) | ≤ ~2 s zonder UI | **haalt norm** (poster ~0.20 s (205 ms)) |
| Eerste trailerbeeld gedecodeerd | monitoren | ~2.33 s (2329 ms) trage 4G |
| Eerste interactieve stap na start | monitoren; geen harde norm | 1.19 s (1188 ms) tot besluitkaart |

Aanbevolen vervolg: asset-splitting / lazy fonts perioden pas na trailer; `index-*.js` nog ~529 KB (build-log).

## Screenshots (360 px)

| Bestand | Scherm |
| --- | --- |
| `docs/screens/mobiel/01-landingspagina.png` | Start |
| `docs/screens/mobiel/02-trailer-laadstand.png` | Trailer poster (titelkaart + Overslaan, vóór eerste shot) |
| `docs/screens/mobiel/02b-trailer-eerste-beeld.png` | Trailer eerste shot gedecodeerd |
| `docs/screens/mobiel/03-introscherm.png` | Intro na Overslaan |
| `docs/screens/mobiel/04-onderzoek-kasboek.png` | Onderzoek + instrument/kasboek in shell |
| `docs/screens/mobiel/05-eerste-keuze.png` | Besluit, eerste kaarten |
| `docs/screens/mobiel/08-a1-onderzoek-360.png` | A1 onderzoek — stappenbalk + stapkaart + kasboek |
| `docs/screens/mobiel/09-a1-besluit-360.png` | A1 besluit — stappenbalk + stapkaart + kaarten |

## 360 px — overlappinge / afkap (visuele check 3 december 2026)

- **Landingspagina:** afleveringskaarten stapelen netjes; geen horizontale scroll.
- **Trailer-laadstand:** RECEPT + titelkaart binnen viewport; Overslaan rechtsboven vrij.
- **Intro:** tekstkolom leesbaar; geen horizontale overflow.
- **Onderzoek / kasboek:** instrumenttegels wrapt; rondebalk in shell kan op smalle breedte drukken — labels kort houden (zie `docs/INSTRUMENTEN.md`).
- **Besluit:** kaarten onder elkaar; geen tekstafkap op kaarttitels in A1-set.
- **Stappenbalk (08/09):** horizontaal scrollbaar op 360 px; labels KIJK / ONDERZOEK / BESLIS / LEG UIT leesbaar; stapkaart boven fase-inhoud.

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
