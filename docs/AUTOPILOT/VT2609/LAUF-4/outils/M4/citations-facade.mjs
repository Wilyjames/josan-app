/**
 * M4 · LES CITATIONS DE LA FILE QUI POINTENT UNE FAÇADE, ET LE CORPS RÉEL.
 *
 * La file promet un `fichier:ligne`. Quand ce `fichier:ligne` tombe sur une
 * FAÇADE — `async X(a) { return kv.X(a); }` — le lot qui l'ouvre voit une
 * délégation d'une ligne et AUCUNE garde, alors que la garde vit ailleurs dans
 * le même module. C'est le piège déjà connu sur `D-IDEM-PATRON` (façade
 * `fuhrpark/repository.js:1482`, corps `:665`) : cet outil le cherche partout.
 *
 * USAGE : node citations-facade.mjs
 *   Lit `BEFUNDE-M4-PART-D-APP.jsonl` (le relevé de `file-des-defauts.mjs`) et
 *   rend, pour chaque citation de façade, la ligne du CORPS à citer à la place.
 */
import fs from 'node:fs';
import path from 'node:path';

const LAUF4 = path.join(import.meta.dirname, '..', '..');
const RACINE = path.join(LAUF4, '..', '..', '..', '..');
const FACADE = /^\s*async\s+(\w+)\s*\([^)]*\)\s*\{\s*return\s+\w+\.\w+\(.*\)\s*;?\s*\},?\s*$/;

/**
 * Façade SUR PLUSIEURS LIGNES — le piège que la version d'une ligne manquait.
 * `kraftstoffRepository.belegPruefen` en est une : `async belegPruefen(args) {`
 * puis un `if (dualSchreiben()) …` puis `return kv.belegPruefen(args);`. Le lot
 * qui l'ouvre voit douze lignes sans garde, et le corps est 1000 lignes plus
 * haut. On la reconnaît à ce qu'elle DÉLÈGUE son propre nom et n'écrit rien
 * elle-même : pas de `sSet`, pas d'avis, pas de garde de rôle ni de mois.
 */
const ECRIT = /\bsSet\b|\bmelde\s*\(|torWache|monatSperrePruefen|logEreignis|throw new Error/;
export function facadeLongue(a, i, nom) {
  if (!new RegExp('^\\s*async\\s+' + nom + '\\s*\\(').test(a[i])) return false;
  let fin = a.length;
  for (let j = i + 1; j < a.length; j++) if (/^  async \w/.test(a[j])) { fin = j; break; }
  if (fin - i > 20) return false;                       // un vrai corps est plus long
  const corps = a.slice(i, fin).join('\n');
  if (ECRIT.test(corps)) return false;                  // elle fait quelque chose elle-même
  return new RegExp('return\\s+\\w+\\.' + nom + '\\s*\\(').test(corps);
}

const cache = new Map();
function lignes(f) {
  if (!cache.has(f)) {
    try { cache.set(f, fs.readFileSync(path.join(RACINE, f), 'utf8').split('\n')); }
    catch { cache.set(f, null); }
  }
  return cache.get(f);
}

/** La ligne du corps réel d'une porte dont la citation tombe sur une façade. */
export function corpsDe(fichier, zeileFacade, nom) {
  const a = lignes(fichier);
  if (!a) return null;
  const candidats = [];
  for (let i = 0; i < a.length; i++) {
    if (i + 1 === zeileFacade) continue;
    if (new RegExp('^\\s*async\\s+' + nom + '\\s*\\(').test(a[i]) && !FACADE.test(a[i]))
      candidats.push(i + 1);
  }
  return candidats.length ? candidats : null;
}

function main() {
  const p = path.join(LAUF4, 'BEFUNDE-M4-PART-D-APP.jsonl');
  if (!fs.existsSync(p)) { console.log('lance d abord file-des-defauts.mjs'); process.exitCode = 1; return; }
  const L = fs.readFileSync(p, 'utf8').split('\n').filter((x) => x.trim()).map((x) => JSON.parse(x));
  let n = 0, fac = 0, resolu = 0, gestes = 0, orphelin = 0;
  const out = [];
  for (const r of L) {
    if (!r.ort || r.ort.startsWith('(')) continue;
    const [f, no] = r.ort.split(':');
    const a = lignes(f); if (!a) continue;
    n++;
    const l = a[Number(no) - 1];
    const nom = (l && (l.match(/^\s*async\s+(\w+)\s*\(/) || [])[1]) || null;
    const m = l && l.match(FACADE);
    const longue = !m && nom && facadeLongue(a, Number(no) - 1, nom);
    if (!m && !longue) continue;
    fac++; gestes += r.gestes;
    const c = corpsDe(f, Number(no), m ? m[1] : nom);
    if (c) resolu++; else orphelin++;
    out.push({ gestes: r.gestes, defaut: r.defaut, tor: r.tor, facade: r.ort, forme: m ? 'une ligne' : 'plusieurs lignes', corps: c ? c.map((x) => f + ':' + x) : null });
  }
  console.log('lignes de la file avec un fichier:ligne = ' + n);
  console.log('CITATIONS QUI POINTENT UNE FAÇADE       = ' + fac + '  (' + (100 * fac / n).toFixed(1) + ' %)');
  console.log('gestes-défauts concernés                = ' + gestes);
  console.log('corps retrouvé dans le même fichier     = ' + resolu + '  | non retrouvé = ' + orphelin);
  console.log('--- la citation à poser à la place ---');
  for (const x of out.sort((a, b) => b.gestes - a.gestes))
    console.log('  ' + String(x.gestes).padStart(3) + '  ' + x.tor + '  [' + x.defaut + ']\n        façade (' + x.forme + ') ' + x.facade + '  →  corps ' + (x.corps ? x.corps.join(' , ') : 'INTROUVABLE dans ce fichier'));
}
if (import.meta.filename === process.argv[1]) main();
