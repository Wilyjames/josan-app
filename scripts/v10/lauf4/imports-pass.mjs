// ============================================================
//  LAUF 4 · LA GARDE D'IMPORTS POUR LA PORTE DU PUSH.
//
//  LA QUESTION : tout import NOMMÉ existe-t-il vraiment chez l'exportateur ?
//  Mesuré par le cas de kontrollen-motif.test.js (socle ab3ce97d6) :
//  `import { kollisionMotif, KOLLISION_GABARIT } from ".../kontrollen.mjs"`
//  — deux noms qui n'existaient dans AUCUNE version du fichier. La
//  réparation du socle avait remis `kontrollen.mjs` à une tête antérieure
//  (train 27) ; le banc, lui, avait survécu. LE RAYON D'UN REVERT N'EST PAS
//  LE FICHIER QU'IL TOUCHE : il faut chercher QUI IMPORTE du fichier
//  reverté, et personne ne le faisait à la main.
//
//  CE QUE CETTE GARDE NE FAIT PAS : elle ne relit jamais `export function`/
//  `export const` dans le texte source pour deviner ce qui est exporté —
//  une liste recomptée à côté du VRAI résolveur est exactement la faute que
//  la maison a payée deux fois cette nuit (deux mesures indépendantes du
//  même symptôme ne valent pas une lecture de l'instrument). Elle IMPORTE
//  réellement le module désigné (le même résolveur ESM que Node, via
//  `import()`) et regarde si le nom existe sur l'objet qu'il rend.
//
//  CE QU'ELLE NE COUVRE PAS, nommé plutôt que caché : les espaces de noms
//  (`import * as X`, toujours résolus, rien à y vérifier), les imports de
//  paquets npm et `node:*` (hors périmètre : c'est le gestionnaire de
//  paquets qui en répond, pas cette garde), et les imports dynamiques
//  (`await import(...)`, forme rare dans ce lot, non balayée).
// ============================================================
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
export const RACINE = join(ICI, "..", "..", "..");
export const DOSSIERS = ["scripts/v10/lauf4", "src/__tests__/lauf4"];

function fichiersDe(dir) {
  const out = [];
  let entrees;
  try { entrees = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entrees) {
    if (e.name === "node_modules") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...fichiersDe(p));
    else if (/\.(mjs|js)$/.test(e.name)) out.push(p);
  }
  return out;
}

const IDENT = /^[A-Za-z_$][\w$]*$/;

/** Les imports NOMMÉS d'un texte source : [{ name, quelle }]. `name` vaut
 *  "default" pour l'import par défaut. Les espaces de noms (`* as X`) et
 *  les imports de type (`import type {...}`) sont ignorés : rien à vérifier
 *  pour le premier (toujours résolu), rien de JS pour le second. */
export function importsNommes(texte) {
  const out = [];
  const re = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(texte))) {
    const kopf = m[1].trim(), quelle = m[2];
    if (/^type\b/.test(kopf) || /^\*\s+as\s+/.test(kopf)) continue;
    const def = /^([A-Za-z_$][\w$]*)\s*(?:,|$)/.exec(kopf);
    if (def) out.push({ name: "default", quelle });
    const kl = /\{([\s\S]*)\}/.exec(kopf);
    if (kl) for (const teil of kl[1].split(",")) {
      const t = teil.replace(/\/\/.*$/gm, "").trim();
      if (!t) continue;
      const as = /^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/.exec(t);
      if (as) out.push({ name: as[1], quelle });
      else if (IDENT.test(t)) out.push({ name: t, quelle });
    }
  }
  return out;
}

/** Le fichier réel désigné par un import relatif, depuis le fichier `von`.
 *  `null` pour un paquet (npm, `node:*`), hors périmètre de cette garde —
 *  et aussi pour une cible `.jsx`/`.json` : Node nu (le CLI de cet outil)
 *  ne les importe pas sans le transform de Vite, et cette garde doit rendre
 *  le MÊME verdict qu'elle tourne sous vitest ou en ligne de commande. Les
 *  noms d'un `.jsx` ou d'un `.json` ne sont donc pas couverts ici — nommé,
 *  pas caché. */
function resoudre(von, quelle) {
  if (!quelle.startsWith(".") || /\.(jsx|json)$/.test(quelle)) return null;
  const basis = join(dirname(von), quelle);
  for (const c of [basis, basis + ".js", basis + ".mjs"]) {
    try { if (statSync(c).isFile()) return c; } catch { /* essai suivant */ }
  }
  return null;
}

/** Les imports nommés CASSÉS d'UN fichier : chaque nom dont la cible,
 *  RÉELLEMENT importée, ne le porte pas. `texte` est injectable (le cas
 *  connu vrai du banc rejoue un texte d'une autre tête que celle du
 *  disque) ; `fichier` reste le chemin réel, pour que les imports relatifs
 *  se résolvent comme ils le feraient vraiment. */
// `resoudreVers` (14.10.2026, à la pose du train 62) : rejouer une PAIRE
// historique — le texte d'un commit contre le module de CE MÊME commit —
// au lieu du texte d'hier contre le module vivant. Sans elle, le cas connu
// vrai d'ab3ce97d6 cessait de mordre le jour où un rendu (K4) remettait au
// générateur les deux noms qu'il lui manquait : la garde n'avait pas
// faibli, c'est son témoin qui mesurait le présent. Le module désigné est
// toujours RÉELLEMENT importé ; seule l'adresse change.
export async function importsCasses(fichier, { texte = readFileSync(fichier, "utf8"), resoudreVers = null } = {}) {
  const casses = [];
  for (const { name, quelle } of importsNommes(texte)) {
    const cible = (resoudreVers && resoudreVers(quelle)) || resoudre(fichier, quelle);
    if (!cible) continue;
    let mod;
    try { mod = await import(pathToFileURL(cible).href); }
    catch (e) {
      const msg = String(e && e.message || e);
      // Node nu n'a pas le transform de Vite : un .mjs qui importe, même
      // loin dans sa chaîne, un .jsx ou un .json nu ne se charge pas ICI.
      // Ce n'est pas un import cassé — c'est une limite de CE runtime. Le
      // banc vitest (Vite derrière) couvre ce cas en entier ; cet avis le
      // nomme au lieu de le faire passer pour un import absent.
      if (/Unknown file extension ".(jsx|json)"|needs an import attribute/.test(msg)) {
        casses.push({ fichier, name, quelle, cible, indetermine: true,
          raison: `hors de portée sous Node nu (${msg.split("\n")[0]}) — vérifié par le banc vitest, pas par ce CLI` });
        continue;
      }
      casses.push({ fichier, name, quelle, cible, raison: `le module cible ne s'importe pas : ${msg}` });
      continue;
    }
    const porte = name === "default" ? "default" in mod : name in mod;
    if (!porte) casses.push({ fichier, name, quelle, cible, raison: `« ${name} » n'existe pas dans ${relative(RACINE, cible)}` });
  }
  return casses;
}

/** Le balayage complet des deux dossiers. Rend la liste à plat des cassés,
 *  chemins relatifs à RACINE pour un rapport stable d'une machine à l'autre. */
export async function balayer(dossiers = DOSSIERS, racine = RACINE) {
  const casses = [];
  for (const d of dossiers) for (const f of fichiersDe(join(racine, d))) {
    for (const c of await importsCasses(f)) {
      casses.push({ ...c, fichier: relative(racine, c.fichier), cible: relative(racine, c.cible) });
    }
  }
  return casses;
}

async function main() {
  const tout = await balayer();
  const casses = tout.filter((c) => !c.indetermine);
  const hors = tout.filter((c) => c.indetermine);
  if (hors.length) {
    console.log(`LAUF 4 · garde d'imports : ${hors.length} import(s) hors de portée sous Node nu (voir le banc vitest).\n`);
    for (const c of hors) console.log(`  ${c.fichier} :: "${c.name}" <- ${c.quelle}`);
    console.log("");
  }
  if (!casses.length) { console.log("LAUF 4 · garde d'imports : 0 import nommé cassé."); return; }
  console.log(`LAUF 4 · garde d'imports : ${casses.length} import(s) nommé(s) cassé(s).\n`);
  for (const c of casses) console.log(`  ${c.fichier} :: "${c.name}" <- ${c.quelle}\n    ${c.raison}`);
  process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
