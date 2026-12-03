/**
 * Genereert tabel- en patroondata voor docs/PATROON-CONTROLE.md (stdout).
 */
import { INTERVENTIE_BY_ID, ALL_INTERVENTIES } from '../data/interventies/all';
import { ROUNDS } from '../data/rounds';
import { kantenVoorKaart } from '../src/game/terugblik/interventieKant';
import { bepaalKant, tellingenVoorKeuzes } from '../src/game/terugblik/regels';
import { VERBORGEN_DELTA, ZICHTBAAR_DELTA, deltaVerzuimVerloop } from '../data/interventies/vertaaltabel';
import type { EpisodeId } from '../data/episodes/meta';

function bronRegel(id: string, episode: EpisodeId): string {
  if (episode === 4) return '`data/terugblik/kantOverrides.ts` → `DEMO_A4_KANTEN`';
  const i = INTERVENTIE_BY_ID[id];
  if (!i) return '—';
  const parts: string[] = [];
  if (VERBORGEN_DELTA[i.verborgen.menselijkeMaat] > 0) parts.push('mm>0');
  if (VERBORGEN_DELTA[i.verborgen.eerlijkheid] > 0) parts.push('eerl>0');
  const prod = ZICHTBAAR_DELTA[i.effect.productiviteit];
  const verz = deltaVerzuimVerloop(i.effect.verzuim);
  const verl = deltaVerzuimVerloop(i.effect.verloop);
  if (prod - verz - verl > 0) parts.push('prod−verz−verl>0');
  return '`src/game/terugblik/interventieKant.ts` (regels ' + parts.join(', ') + ')';
}

function comb2(arr: string[]) {
  const out: [string, string][] = [];
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++) out.push([arr[i]!, arr[j]!]);
  return out;
}

function mogelijkeKanten(ep: EpisodeId): Set<string> {
  const kants = new Set<string>();
  if (ep === 4) {
    const r1 = ROUNDS[1].cards.map((c) => c.id);
    const r2 = ROUNDS[2].cards.map((c) => c.id);
    for (const a of comb2(r1))
      for (const b of comb2(r2)) {
        const k = bepaalKant(tellingenVoorKeuzes(4, [...a, ...b]));
        kants.add(k);
      }
    return kants;
  }
  const ids = Object.keys(INTERVENTIE_BY_ID).filter((id) => id.startsWith(`a${ep}-`));
  const r1 = ids.filter((id) => /-1-/.test(id));
  const r2 = ids.filter((id) => /-2-/.test(id));
  for (const a of comb2(r1))
    for (const b of comb2(r2)) {
      const k = bepaalKant(tellingenVoorKeuzes(ep, [...a, ...b]));
      kants.add(k);
    }
  return kants;
}

console.log('## Kaarttabel (auto)\n');
console.log('| Deel | id | Kaartnaam | Kant(en) | Bron |');
console.log('| --- | --- | --- | --- | --- |');

for (const i of ALL_INTERVENTIES.sort((a, b) => a.id.localeCompare(b.id))) {
  const k = kantenVoorKaart(i.episode, i.id);
  console.log(
    `| A${i.episode} | \`${i.id}\` | ${i.naam.replace(/\|/g, '\\|')} | ${k.join(', ') || '—'} | ${bronRegel(i.id, i.episode)} |`,
  );
}
for (const r of [1, 2] as const) {
  for (const c of ROUNDS[r].cards) {
    const k = kantenVoorKaart(4, c.id);
    console.log(
      `| A4 | \`${c.id}\` | ${c.t.replace(/\|/g, '\\|')} | ${k.join(', ') || '—'} | ${bronRegel(c.id, 4)} |`,
    );
  }
}

console.log('\n## Patronen per deel (alle 2+2-combinaties)\n');
for (const ep of [1, 2, 3, 4, 5] as const) {
  const k = [...mogelijkeKanten(ep)].sort();
  console.log(`- **A${ep}:** ${k.join(', ')}`);
}

const seed = {
  1: ['a1-1-3', 'a1-1-4', 'a1-2-3', 'a1-2-4'],
  2: ['a2-1-3', 'a2-1-4', 'a2-2-1', 'a2-2-4'],
};
console.log('\n## Rode-draad-seed A1 tellingen\n');
const t1 = tellingenVoorKeuzes(1, seed[1]);
console.log(JSON.stringify(t1), '→', bepaalKant(t1));
for (const id of seed[1]) {
  console.log(id, INTERVENTIE_BY_ID[id]?.naam, kantenVoorKaart(1, id));
}