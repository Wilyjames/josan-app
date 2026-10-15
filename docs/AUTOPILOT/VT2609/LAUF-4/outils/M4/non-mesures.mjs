/**
 * M4 · LES GESTES NON MESURÉS D'UN RELEVÉ DE BANC — et leur cause.
 *
 * DÉFINITION, écrite avant tout chiffre :
 *   est NON MESURÉ tout geste dont le verdict du banc n'est NI `PASS` NI `FAIL`.
 *   Les gestes ABSENTS du relevé ne sont pas comptés : ils ne sont pas joués,
 *   c'est autre chose.
 *
 * CINQ CAUSES, lues dans le verdict puis dans le motif du geste :
 *   M  le monde ne porte pas l'objet du geste            → verdict MONDE
 *   F  l'outil a cassé pendant le geste                  → verdict FEHLER
 *   D  l'entrée décrit sa DONNÉE au lieu des arguments    ┐ verdict
 *   E  la porte vit dans un COMPOSANT : geste d'ÉCRAN     ├ NICHT_SPIELBAR,
 *   O  le geste ne NOMME pas son objet                    ┘ départagés au motif
 *
 * USAGE : node non-mesures.mjs [dossier des BEWEIS-BANC-<jour>.jsonl]
 *   sans argument : le dossier LAUF-4 de ce dépôt.
 *   Écrit son compte sur la sortie standard, avec un exemple NOMMÉ par cause.
 */
import fs from 'node:fs';
import path from 'node:path';

const DOSSIER = process.argv[2]
  || path.join(import.meta.dirname, '..', '..');

// « la porte vit dans un composant de l'app » — les deux tournures du banc.
const ECRAN = /est (nommée|définie) dans un? (composant|fichier)|se joue à l'écran/;
// « l'entrée du geste décrit sa donnée au lieu des arguments de la porte »
const DONNEE = /l'entrée du geste décrit sa donnée/;

export function causeDe(o) {
  if (o.verdict === 'MONDE') return 'M';
  if (o.verdict === 'FEHLER') return 'F';
  const m = String(o.motif || '');
  if (DONNEE.test(m)) return 'D';
  if (ECRAN.test(m)) return 'E';
  return 'O';
}

const LIBELLE = {
  M: "le monde ne porte pas l'objet du geste",
  E: "la porte vit dans un COMPOSANT de l'app, pas dans le magasin : geste d'ÉCRAN",
  D: "l'entrée du geste décrit sa DONNÉE au lieu des arguments de la porte",
  O: "le geste ne NOMME pas son objet",
  F: "l'outil a cassé pendant le geste",
};

function main() {
  const files = fs.readdirSync(DOSSIER)
    .filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
  if (!files.length) { console.log('AUCUN BEWEIS-BANC-<jour>.jsonl dans ' + DOSSIER); process.exitCode = 1; return; }
  let n = 0; const verdicts = new Map();
  const causes = new Map(); const portes = new Map(); const exemple = new Map();
  for (const f of files) for (const l of fs.readFileSync(path.join(DOSSIER, f), 'utf8').split('\n')) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    n++; verdicts.set(o.verdict, (verdicts.get(o.verdict) || 0) + 1);
    if (o.verdict === 'PASS' || o.verdict === 'FAIL') continue;
    const c = causeDe(o);
    causes.set(c, (causes.get(c) || 0) + 1);
    if (!portes.has(c)) portes.set(c, new Set());
    portes.get(c).add(o.tor);
    if (!exemple.has(c)) exemple.set(c, { id: o.id, tor: o.tor, motif: String(o.motif || '').slice(0, 170) });
  }
  const nm = [...causes.values()].reduce((a, b) => a + b, 0);
  console.log('dossier                 = ' + DOSSIER);
  console.log('jours lus               = ' + files.length);
  console.log('gestes joués au banc    = ' + n);
  for (const [k, v] of [...verdicts.entries()].sort((a, b) => b[1] - a[1]))
    console.log('   ' + String(v).padStart(5) + '  ' + k);
  console.log('GESTES NON MESURÉS      = ' + nm + '  soit ' + (n ? (100 * nm / n).toFixed(1) : '0') + ' %');
  console.log('--- par cause ---');
  for (const c of ['M', 'E', 'D', 'O', 'F']) {
    const v = causes.get(c) || 0;
    console.log('  ' + c + '  ' + String(v).padStart(5) + '  ' + String((portes.get(c) || new Set()).size).padStart(3) + ' portes  ' + LIBELLE[c]);
    const e = exemple.get(c);
    if (e) console.log('        exemple : ' + e.id + '\n          · ' + e.tor + ' — ' + e.motif);
  }
}
if (import.meta.filename === process.argv[1]) main();
