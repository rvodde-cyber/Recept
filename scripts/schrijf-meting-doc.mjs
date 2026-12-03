import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(ROOT, 'scripts', 'meting-4g-output.json'), 'utf8'));
const datum = '3 december 2026';

function fmtMs(n) {
  return `${(n / 1000).toFixed(2)} s (${Math.round(n)} ms)`;
}

function fmtKb(n) {
  return `${(n / 1024).toFixed(1)} KB`;
}

const s = data.slow4g.median;
const f = data.fast4g.median;

const body = `# Meting mobiel — trage en snelle 4G

**Datum:** ${datum}  
**Build:** \`npm run build\` + \`npm run preview\` (http://localhost:4173)  
**Viewport:** 360 × 740 px, deviceScaleFactor 2  
**Browser:** Chromium (Playwright 1.49.1, eenmalig in \`scripts/.meting-pkg/\`)  
**Herhalingen:** 3 per profiel; waarden hieronder = **mediaan**  
**A11y:** \`prefers-reduced-motion: reduce\` (handmatige cold-open-flow voor reproduceerbare doorloop)

## Netwerk (CDP Network.emulateNetworkConditions + CPU-throttle)

| Profiel | Download | Upload | Latency | CPU |
| --- | --- | --- | --- | --- |
| Trage 4G | 1,6 Mbps | 0,75 Mbps | 150 ms | ×4 |
| Snelle 4G | 9 Mbps | 4,5 Mbps | 85 ms | ×1 |

## Meetpunten (aflevering 1)

| # | Meetpunt | Trage 4G (mediaan) | Snelle 4G (mediaan) |
| --- | --- | --- | --- |
| 1 | Landingspagina zichtbaar (\`h1.landing-title\`) | ${fmtMs(s.landingMs)} | ${fmtMs(f.landingMs)} |
| 2 | Bytes over de draad tot dat moment (encoded, alleen eerste load) | ${fmtKb(s.transferBytes)} | ${fmtKb(f.transferBytes)} |
| 3a | Start aflevering 1 → poster zichtbaar (titelkaart + Overslaan) | ${fmtMs(s.trailerPosterMs ?? s.trailerVisibleMs)} | ${fmtMs(f.trailerPosterMs ?? f.trailerVisibleMs)} |
| 3b | Start aflevering 1 → eerste trailerbeeld gedecodeerd | ${fmtMs(s.trailerImgDecodedMs)} | ${fmtMs(f.trailerImgDecodedMs)} |
| 3c | Bytes trailer-tijdlijn tot eerste beeld gedecodeerd | ${fmtKb(s.trailerEncodedBytes)} | ${fmtKb(f.trailerEncodedBytes)} |
| 4 | Overslaan → introscherm zichtbaar | ${fmtMs(s.introMs)} | ${fmtMs(f.introMs)} |
| 5 | Cold-open overslaan → eerste interventiekaart (besluit) | ${fmtMs(s.keuzeMs)} | ${fmtMs(f.keuzeMs)} |

*Meetpunt 5 omvat bewuste taps (cold-briefing, ronde-trailer overslaan via “Naar de scène”, Stop, minimaal onderzoek). Het is geen puur passieve laadtijd.*

## Ruwe runs

### Trage 4G

\`\`\`json
${JSON.stringify(data.slow4g.runs, null, 2)}
\`\`\`

### Snelle 4G

\`\`\`json
${JSON.stringify(data.fast4g.runs, null, 2)}
\`\`\`

## Limiet-voorstellen (jongeren / 360 px)

| Norm | Doel | Trage 4G nu |
| --- | --- | --- |
| Landingspagina bruikbaar | ≤ ~3 s tot titel zichtbaar | ${s.landingMs <= 3000 ? '**haalt norm**' : '**boven norm**'} (${fmtMs(s.landingMs)}) |
| Geen leeg scherm trailer (poster) | ≤ ~2 s zonder UI | ${(s.trailerPosterMs ?? s.trailerVisibleMs) <= 2000 ? '**haalt norm**' : '**boven norm**'} (poster ~${fmtMs(s.trailerPosterMs ?? s.trailerVisibleMs)}) |
| Eerste trailerbeeld gedecodeerd | monitoren | ~${fmtMs(s.trailerImgDecodedMs)} trage 4G |
| Eerste interactieve stap na start | monitoren; geen harde norm | ${fmtMs(s.keuzeMs)} tot besluitkaart |

Aanbevolen vervolg: asset-splitting / lazy fonts perioden pas na trailer; \`index-*.js\` nog ~529 KB (build-log).

## Screenshots (360 px)

| Bestand | Scherm |
| --- | --- |
| \`docs/screens/mobiel/01-landingspagina.png\` | Start |
| \`docs/screens/mobiel/02-trailer-laadstand.png\` | Trailer poster (titelkaart + Overslaan, vóór eerste shot) |
| \`docs/screens/mobiel/02b-trailer-eerste-beeld.png\` | Trailer eerste shot gedecodeerd |
| \`docs/screens/mobiel/03-introscherm.png\` | Intro na Overslaan |
| \`docs/screens/mobiel/04-onderzoek-kasboek.png\` | Onderzoek + instrument/kasboek in shell |
| \`docs/screens/mobiel/05-eerste-keuze.png\` | Besluit, eerste kaarten |
| \`docs/screens/mobiel/08-a1-onderzoek-360.png\` | A1 onderzoek — stappenbalk + stapkaart + kasboek |
| \`docs/screens/mobiel/09-a1-besluit-360.png\` | A1 besluit — stappenbalk + stapkaart + kaarten |

## 360 px — overlappinge / afkap (visuele check ${datum})

- **Landingspagina:** afleveringskaarten stapelen netjes; geen horizontale scroll.
- **Trailer-laadstand:** RECEPT + titelkaart binnen viewport; Overslaan rechtsboven vrij.
- **Intro:** tekstkolom leesbaar; geen horizontale overflow.
- **Onderzoek / kasboek:** instrumenttegels wrapt; rondebalk in shell kan op smalle breedte drukken — labels kort houden (zie \`docs/INSTRUMENTEN.md\`).
- **Besluit:** kaarten onder elkaar; geen tekstafkap op kaarttitels in A1-set.
- **Stappenbalk (08/09):** horizontaal scrollbaar op 360 px; labels KIJK / ONDERZOEK / BESLIS / LEG UIT leesbaar; stapkaart boven fase-inhoud.

## Cache-headers (build)

\`public/_headers\` → gekopieerd naar \`dist/_headers\`:

- \`/assets/*\` → \`Cache-Control: public, max-age=31536000, immutable\`
- \`/beelden/*\` → \`Cache-Control: public, max-age=604800\`
- \`/*\` veiligheidsheaders ongewijzigd; \`index.html\` zonder lange cache (geen aparte regel).

Cloudflare Pages: respecteert \`_headers\` in de publish-map; cache voor hashed assets valt grotendeels samen met CF’s standaard, expliciete regels maken gedrag voorspelbaar op andere hosts.

## Lettertypes

Bundelde @fontsource-bestanden bevatten \`font-display: swap\` (poster-pack + periodes); geen extra import-wijziging nodig.

## Reproductie

\`\`\`bash
npm run build && npm run preview
# andere terminal:
$env:METING_RUNS=3; node scripts/.meting-pkg/run.mjs
node scripts/schrijf-meting-doc.mjs
\`\`\`
`;

writeFileSync(join(ROOT, 'docs', 'METING-4G.md'), body, 'utf8');
console.log('Geschreven: docs/METING-4G.md');