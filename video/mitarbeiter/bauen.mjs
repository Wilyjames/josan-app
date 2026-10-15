// Prépare le drehbuch pour la chaîne : écrit <build>/drehbuch.json.
//   node video/mitarbeiter/bauen.mjs <build>
//
// Deux choses s'y calculent, une fois pour toutes :
//  1. `ring` : le rectangle que la capture a mesuré elle-même (manifestes de
//     scripts/handbuch/unterweisung-start-bilder.mjs), DANS CHAQUE LANGUE ; un
//     texte turc plus long décale les blocs, un rectangle allemand tomberait à côté.
//  2. `vorLit` : les onglets déjà découverts avant chaque épisode, pour que les
//     sept points de la semaine restent allumés d'un épisode à l'autre.

import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const build = resolve(process.argv[2]);
// les captures du film : JOSAN_BILDER, sinon celles de la Unterweisung
const BILDER = process.env.JOSAN_BILDER ? resolve(process.env.JOSAN_BILDER) : resolve(ICI, '../../output/unterweisung-start/bilder');
const { EPISODEN, STIMMEN, TABS } = await import(pathToFileURL(resolve(ICI, 'drehbuch.mjs')).href);

// les manifestes, du plus ancien au plus récent : le dernier mot gagne
const caps = {};
readdirSync(BILDER).filter((f) => f.startsWith('manifest'))
  .map((f) => [statSync(resolve(BILDER, f)).mtimeMs, f]).sort((a, b) => a[0] - b[0])
  .forEach(([, f]) => Object.assign(caps, JSON.parse(readFileSync(resolve(BILDER, f), 'utf8')).captures || {}));

const BW = 956, BH = 2000;
function ring(lang, shot, wahl) {
  const c = caps[`${lang}__${shot}__tel`];
  const rs = (c && c.rings) || [];
  if (!rs.length) throw new Error(`aucun anneau mesuré pour ${lang}__${shot}`);
  const nimm = wahl === 'alle' ? rs : [rs[wahl] || rs[0]];
  const x0 = Math.min(...nimm.map((r) => r.x)), y0 = Math.min(...nimm.map((r) => r.y));
  const x1 = Math.max(...nimm.map((r) => r.x + r.w)), y1 = Math.max(...nimm.map((r) => r.y + r.h));
  const pad = 6;
  return [Math.round(x0 * BW) - pad, Math.round(y0 * BH) - pad, Math.round((x1 - x0) * BW) + 2 * pad, Math.round((y1 - y0) * BH) + 2 * pad];
}

const lit = [];
const out = EPISODEN.map((ep) => {
  const vorLit = [...lit];
  const plaene = ep.plaene.map((p) => {
    const v = { ...p.v };
    if (v.ring !== undefined && v.ring !== null) {
      v.focus = { de: ring('de', v.shot, v.ring), tr: ring('tr', v.shot, v.ring) };
      delete v.ring;
    }
    if (v.tab && !lit.includes(v.tab)) lit.push(v.tab);
    return { ...p, v };
  });
  return { ...ep, vorLit, plaene };
});

mkdirSync(build, { recursive: true });
writeFileSync(resolve(build, 'drehbuch.json'), JSON.stringify({ STIMMEN, TABS, EPISODEN: out }));
console.log(`${out.length} épisodes, ${out.reduce((n, e) => n + e.plaene.length, 0)} plans ; onglets découverts : ${lit.join(', ')}`);
