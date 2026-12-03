/**
 * Genereert docs/KOSTENTOELICHTING-VOORSTEL.md — alleen voorstel, geen datawijziging.
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const u = (p) => pathToFileURL(p).href;

const { ALL_INTERVENTIES } = await import(u(join(ROOT, 'data/interventies/all.ts')));
const { episodeMeta } = await import(u(join(ROOT, 'data/episodes/meta.ts')));
const { kostenInPunten } = await import(u(join(ROOT, 'data/interventies/vertaaltabel.ts')));
const { formatBedrag } = await import(u(join(ROOT, 'src/lib/formatBedrag.ts')));

/** Voorstel per id — max 90 tekens of "geen nodig". Zes toegepaste kaarten markeren we in de tabel. */
const VOORSTEL = {
  'a1-1-1': '**toegepast**',
  'a1-1-2': 'Opleidingsdagen, salaris tijdens leren en begeleiding door ervaren ploegleider.',
  'a1-1-3': 'Verbouwing, meubilair, schoonmaak en onderhoud gedurende de eerste maanden.',
  'a1-1-4': 'Bureaumarge, werving, onboarding en begeleiding op de vloer.',
  'a1-2-1': '**toegepast**',
  'a1-2-2': 'Uitbetaling bij hogere productie; administratie en controle op aanspraken.',
  'a1-2-3': 'Aanschaf, installatie, onderhoudscontract en opleiding operators.',
  'a1-2-4': '**toegepast**',
  'a2-1-1': 'Extern advies, workshops en uren van MT en HR om het functiehuis vast te leggen.',
  'a2-1-2': '**toegepast**',
  'a2-1-3': 'Salaris, werving, werkplek en tijd om processen over te dragen.',
  'a2-1-4': 'Bureaus, advertenties, selectiegesprekken en onboarding van nieuwe mensen.',
  'a2-2-1': '**toegepast**',
  'a2-2-2': 'Uitbetaling bij volume; controle op declaraties en verdeling tussen ploegen.',
  'a2-2-3': 'Cursusgeld, vervanging op de lijn en administratie van aanvragen.',
  'a2-2-4': '**toegepast**',
  'a3-1-1': 'Administratie, rapportages en overleg tussen afdelingen over verdeelsleutels.',
  'a3-1-2': 'Software, datakoppelingen en uren om dashboards betrouwbaar te houden.',
  'a3-1-3': 'Headhunters, salaris en inwerktraject; kennisoverdracht van vertrekkenden.',
  'a3-1-4': 'Opleidingstrajecten, coaches en tijd van leidinggevenden voor beoordeling.',
  'a3-2-1': 'Advies, begeleiding bij ontslag en sociaal plan; vergadertijd en communicatie.',
  'a3-2-2': 'Licenties, implementatie, migratie van data en training planners.',
  'a3-2-3': 'Uren HR en ploegleiders om overstappen en vervanging te regelen.',
  'a3-2-4': 'Juridisch advies, uitgifte van aandelen en communicatie naar de werkvloer.',
  'a5-1-1': 'Vergaderingen met familie, notaris en MT; voorbereiding en verslaglegging.',
  'a5-1-2': 'Werving, salaris, onboarding en afscheid van de vorige leiding.',
  'a5-1-3': 'Mentoruren, cursussen en tijd die zij niet op andere taken besteedt.',
  'a5-1-4': 'Notaris, archiefmedewerker en uren om documenten te ordenen en te scannen.',
  'a5-2-1': 'Facilitator, werksessies en uren die de lijn stilligt tijdens het gesprek.',
  'a5-2-2': 'Due diligence, adviseurs en dealteam; veel interne vergadertijd.',
  'a5-2-3': 'Consultancy, systemen uitfaseren en tijd om nieuwe afspraken te maken.',
  'a5-2-4': 'Onderhoud, veiligheid en programmering van bezoek en ontmoetingen.',
};

const lines = [
  '# Voorstel kostentoelichting — alle interventiekaarten (A1–A3, A5)',
  '',
  '**Status:** concept voor review door Richard — **niet toegepast** behalve zes kaarten in A1/A2 (gemarkeerd).',
  '',
  'Doel: korte regel onder het bedrag op de besluitkaart; maximaal 90 tekens; stijl concreet en nuchter.',
  '',
  '| Deel | id | Kaartnaam | Bedrag (A1 = 1984) | Omschrijving | Voorstel `kostenToelichting` |',
  '| --- | --- | --- | --- | --- | --- |',
];

for (const i of ALL_INTERVENTIES.sort((a, b) => a.id.localeCompare(b.id))) {
  const meta = episodeMeta(i.episode);
  const bedrag = formatBedrag(kostenInPunten(i.kostenCategorie), meta.periodKey, 'standaard');
  const voorstel = VOORSTEL[i.id] ?? 'geen nodig';
  const oms = i.omschrijving.replace(/\|/g, '\\|').slice(0, 80) + (i.omschrijving.length > 80 ? '…' : '');
  lines.push(
    `| A${i.episode} | \`${i.id}\` | ${i.naam.replace(/\|/g, '\\|')} | ${bedrag} | ${oms} | ${voorstel} |`,
  );
}

lines.push('', '---', '', '*Gegenereerd met `node scripts/gen-kostentoelichting-voorstel.mjs`.*');

const out = join(ROOT, 'docs', 'KOSTENTOELICHTING-VOORSTEL.md');
writeFileSync(out, lines.join('\n') + '\n', 'utf8');
console.log('Geschreven:', out);