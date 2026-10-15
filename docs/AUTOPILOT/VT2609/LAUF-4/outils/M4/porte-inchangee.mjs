/**
 * M4 · LA CONDITION ③ D'UN ÉVEIL, CÂBLÉE — **LE CODE DE LA PORTE A-T-IL BOUGÉ
 * ENTRE LES DEUX MESURES ?**
 *
 * D2 l'exige sur sa propre règle, et elle a raison : « un PASS né de rien n'a
 * été mesuré qui devient FAIL quand la chose est enfin mesurée n'est pas une
 * régression » **ne vaut QUE si le code n'a pas bougé, et établi PAR
 * L'HISTORIQUE, pas par lecture.** Sans ③, la règle devient l'excuse parfaite
 * pour classer n'importe quel rouge neuf en « instrument qui s'éveille ».
 *
 * CE QUE CET OUTIL FAIT DE MIEUX QU'UN `git log` : il compare l'**EMPREINTE DU
 * CONTENU** (le blob) du fichier dans les deux arbres. Un parcours de journal
 * peut manquer un changement suivi d'un retour en arrière — deux commits qui
 * s'annulent laissent le fichier identique mais le journal non vide. L'égalité
 * des blobs ne peut pas se tromper dans ce sens : **si les deux empreintes sont
 * égales, le fichier est OCTET POUR OCTET le même dans les deux mesures.**
 *
 * USAGE : node porte-inchangee.mjs <commit A> <commit B> <porte> [porte …]
 *   EXIT=0 si TOUTES les portes sont inchangées entre A et B.
 *   EXIT=1 dès qu'une a bougé, ou qu'on ne peut pas l'établir — **un instrument
 *   refuse plutôt que de laisser classer.**
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const RACINE = path.join(import.meta.dirname, '..', '..', '..', '..', '..', '..');
const git = (...a) => execFileSync('git', a, { cwd: RACINE, encoding: 'utf8' }).trim();

let REG = null;
function fichierDe(porte) {
  if (!REG) {
    const g = JSON.parse(fs.readFileSync(path.join(RACINE, 'src/diagnose/gate-sweep.json'), 'utf8'));
    REG = new Map((g.tore || []).map((t) => [t.porte, t]));
  }
  const z = REG.get(porte);
  return z ? z.datei : null;
}

/** `{ inchangee, blobA, blobB, dernier }` pour une porte entre deux commits. */
export function porteInchangee(a, b, porte) {
  const f = fichierDe(porte);
  if (!f) return { inchangee: null, raison: 'porte hors du registre du Gate Sweep' };
  let blobA, blobB;
  try { blobA = git('rev-parse', a + ':' + f); } catch { return { inchangee: null, fichier: f, raison: 'fichier absent de ' + a }; }
  try { blobB = git('rev-parse', b + ':' + f); } catch { return { inchangee: null, fichier: f, raison: 'fichier absent de ' + b }; }
  let dernier = null;
  try { dernier = git('log', '-n', '1', '--format=%h %ad %s', '--date=short', b, '--', f); } catch { /* sans gravité */ }
  return { inchangee: blobA === blobB, fichier: f, blobA, blobB, dernier };
}

function main() {
  const [a, b, ...portes] = process.argv.slice(2);
  if (!a || !b || !portes.length) {
    console.log('USAGE : node porte-inchangee.mjs <commit A> <commit B> <porte> [porte …]');
    process.exitCode = 2; return;
  }
  console.log('A = ' + a + '   B = ' + b);
  let rouge = false;
  for (const p of portes) {
    const r = porteInchangee(a, b, p);
    if (r.inchangee === null) { console.log('   ? ' + p + ' — ' + r.raison); rouge = true; continue; }
    if (r.inchangee) {
      console.log('   ✔ ' + p + '\n       ' + r.fichier + '  blob ' + r.blobA.slice(0, 12) + ' dans LES DEUX'
        + (r.dernier ? '\n       dernier changement : ' + r.dernier : ''));
    } else {
      console.log('   ✘ ' + p + ' — LE FICHIER A BOUGÉ ENTRE A ET B\n       ' + r.fichier
        + '\n       A ' + r.blobA.slice(0, 12) + '   B ' + r.blobB.slice(0, 12)
        + '\n       → un rouge neuf ici peut être un VRAI DÉFAUT arrivé par une fonte. Ne le classe pas en éveil.');
      rouge = true;
    }
  }
  if (rouge) { console.log('\n*** ROUGE — condition ③ NON établie pour au moins une porte : ne classe rien. ***'); process.exitCode = 1; }
  else console.log('\nVERT — condition ③ établie : le code de ces portes est identique dans les deux mesures.');
}
if (import.meta.filename === process.argv[1]) main();
