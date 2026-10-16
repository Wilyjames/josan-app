// ============================================================
//  BUGS-947 — RECALER LES CITATIONS « fichier:ligne » APRES UN LOT.
//  Outil de L12 (16.10.2026), pose par la fenetre au commit d instrument.
//
//  LE MAL QUE CET OUTIL TRAITE, nomme par le registre de la campagne :
//  « un numero, une signature, une liste d'arguments, une distance en
//  caracteres : tout ancrage qui n'est pas derive du contenu finit par
//  mentir. 35 des 38 premiers rouges de fusion etaient de cette famille,
//  pas des regressions. »
//
//  Les instruments tenus a la main (`scripts/v10/lauf4/kontrollen.mjs`,
//  `register-spalten.mjs`) citent le code par NUMERO DE LIGNE. Des qu'un lot
//  insere dix lignes, ces citations designent autre chose — sans que rien
//  d'affirme ait change.
//
//  LES DEUX DISCRIMINANTS, et ils sont de la meme famille (le contenu, pas
//  la position). Trouves separement, par deux chemins differents, sur deux
//  arbres differents — ils donnent le meme compte d'irrecuperables, ce qui
//  est une verification croisee gratuite :
//
//    ① LE VOISINAGE (coordination) — les lignes autour de la ligne citee.
//    ② L'INDENTATION (L12) — elle fait partie du texte, et `trim()` la jette.
//       Gratuit, et il resout a lui seul les doublons de forme : deux
//       `await spure({ aktion: "urlaub_storniert"` coexistent dans
//       `urlaubStornieren` (branche orpheline a 8 espaces, chemin ordinaire
//       a 4) — DEJA sur la base, donc une ambiguite de la SOURCE et non
//       d'un lot. Trimes, ils sont indistinguables ; gardes, non.
//
//  CET OUTIL applique ② puis, s'il reste plusieurs candidats, la PORTE
//  ENGLOBANTE (le `async <nom>(` le plus proche au-dessus) — qui est la
//  forme la plus stable du voisinage ①.
//
//  CE QU'IL NE PEUT PAS FAIRE, ET C'EST LA VRAIE LECON. Une citation qui
//  pointe une ligne SANS CONTENU (`}`, `},`, `//`, `*`, `return neu;`, un
//  trait de separation) n'est recalable par aucun algorithme : elle ne
//  designait deja rien de stable. Ce n'est pas le recalage qui echoue, c'est
//  la citation qui etait vide des le depart. Celles-la sont LISTEES a part,
//  pour etre repointees a la main sur ce qu'elles VOULAIENT dire.
//
//  SA LIMITE DE FORME : il ne lit que les citations a CHEMIN COMPLET depuis
//  la racine. La classe courte (`repository.js:168` dans une prose) et les
//  citations de fichiers renommes ou supprimes lui echappent — il sort
//  « introuvable a <ref> » sur stderr plutot que de deviner. C'est voulu.
//
//  LECTURE SEULE : il n'ecrit rien, il propose. Mesure sur L12 :
//  220 citations, 214 recalees par programme (97 %), 6 a repointer.
//
//  USAGE
//    node recalage.mjs <ref-git-de-base> <fichier> [<fichier>...]
//  EXEMPLE
//    node recalage.mjs origin/bugs947/base src/modules/antraege/repository.js
//  LE CITEUR se change par --citeur (defaut : kontrollen.mjs) :
//    node recalage.mjs --citeur scripts/v10/lauf4/register-spalten.mjs <ref> <f>
// ============================================================
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
let CITEUR = "scripts/v10/lauf4/kontrollen.mjs";
const i = args.indexOf("--citeur");
if (i !== -1) { CITEUR = args[i + 1]; args.splice(i, 2); }
const [refBase, ...fichiers] = args;

if (!refBase || !fichiers.length) {
  console.error("usage: node recalage.mjs [--citeur <f>] <ref-base> <fichier> [<fichier>...]");
  process.exit(2);
}

/** TOUS LES CHEMINS SE LISENT DEPUIS LA RACINE DU DEPOT, jamais depuis le
 *  dossier courant : cet outil vit dans `scripts/v10/lauf4/` et doit rendre le
 *  meme resultat qu'on l'appelle de la racine ou de son propre dossier. Les
 *  citations qu'il recale sont elles-memes ecrites relativement a la racine. */
const RACINE = execSync("git rev-parse --show-toplevel", { encoding: "utf8" }).trim();
const abs = (f) => join(RACINE, f);
/** `git show` depuis la racine, pour la meme raison. */
const auBase = (ref, f) =>
  execSync(`git show ${ref}:${f}`, { encoding: "utf8", maxBuffer: 1 << 28, cwd: RACINE });

/** La porte englobante : le `async <nom>(` ou `function <nom>` le plus proche
 *  AU-DESSUS de la ligne. C'est la forme la plus stable du voisinage. */
const porte = (lignes, n) => {
  for (let k = n - 1; k >= 0; k--) {
    const m = /^\s*async\s+(\w+)\s*[(:]|^\s*(?:async\s+)?function\s+(\w+)/.exec(lignes[k]);
    if (m) return m[1] || m[2];
  }
  return "?";
};

const citeur = readFileSync(abs(CITEUR), "utf8");
let gTotal = 0, gOk = 0, gMain = 0;

for (const f of fichiers) {
  let base;
  try {
    base = auBase(refBase, f).split("\n");
  } catch {
    console.error(`!! ${f} : introuvable a ${refBase}`);
    continue;
  }
  const actuel = readFileSync(abs(f), "utf8").split("\n");
  const re = new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ":(\\d+)", "g");
  const cits = [...new Set([...citeur.matchAll(re)].map((m) => +m[1]))].sort((a, b) => a - b);

  const table = [], aLaMain = [];
  for (const n of cits) {
    const txt = base[n - 1];                       // INDENTATION GARDEE
    if (txt === undefined || !txt.trim()) { aLaMain.push(`${n} : ligne vide sur la base`); continue; }
    const idx = actuel.map((l, k) => [l, k + 1]).filter(([t]) => t === txt).map(([, k]) => k);
    if (idx.length === 1) { table.push([n, idx[0], "texte+indentation"]); continue; }
    if (idx.length === 0) { aLaMain.push(`${n} : texte absent :: ${txt.trim().slice(0, 60)}`); continue; }
    const pb = porte(base, n);
    const seuls = idx.filter((c) => porte(actuel, c) === pb);
    if (seuls.length === 1) table.push([n, seuls[0], `porte ${pb}`]);
    else aLaMain.push(`${n} : ligne SANS CONTENU, ${idx.length} candidats, porte ${pb} :: ${txt.trim().slice(0, 50)}`);
  }

  gTotal += cits.length; gOk += table.length; gMain += aLaMain.length;
  console.log(`\n== ${f}`);
  console.log(`   ${cits.length} citations dans ${CITEUR} · ${table.length} recalees · ${aLaMain.length} a repointer a la main`);
  for (const [a, b, c] of table) console.log(`   ${a} -> ${b}   (${c})`);
  for (const r of aLaMain) console.log(`   !! ${r}`);
}

console.log(`\nTOTAL : ${gTotal} citations · ${gOk} recalees par programme · ${gMain} a repointer a la main`);
console.log("Rien n'a ete ecrit : cet outil propose, il ne corrige pas.");
