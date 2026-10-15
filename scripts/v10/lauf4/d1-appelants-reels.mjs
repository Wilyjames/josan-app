#!/usr/bin/env node
/** LAUF 4 · QUI, DANS L'APP RÉELLE, APPELLE CETTE PORTE — ET L'APPELLE-T-IL À VIDE ?
 *
 *  LA QUESTION DE COORD, posée mot pour mot sur `D-PORTE-CASSE-A-VIDE` :
 *  « qui, dans l'app RÉELLE, appelle la porte de cette façon ? Si personne,
 *  c'est un DURCISSEMENT et non un défaut vécu. » Elle ne se répond pas en
 *  lisant la porte : elle se répond en comptant ses appelants.
 *
 *  CET OUTIL NE JUGE RIEN. Il rend des sites, leur texte et un verdict de
 *  FORME — « cet appel passe quelque chose » / « cet appel est à vide ». Ce
 *  qu'il faut en faire appartient au lot qui porte la porte.
 *
 *  DEUX PASSES, ET ELLES NE DISENT PAS LA MÊME CHOSE. C'est tout l'intérêt :
 *    · LA PASSE EXACTE — le nom entier tel que le registre l'écrit
 *      (`distanzRepository.setzenViele`). Ce sont les appelants de CETTE
 *      porte, sans discussion.
 *    · LA PASSE PAR MÉTHODE — `.setzenViele(` seul. Elle rattrape l'appelant
 *      qui a renommé l'objet à l'import, et elle ramasse AUSSI les HOMONYMES
 *      d'autres modules. Elle est donc rendue À PART et JAMAIS mêlée à la
 *      première : `.antworten(` trouve quatre portes de quatre modules.
 *
 *  > UN NOM DE MÉTHODE N'EST PAS UNE PORTE. COMPTER LES DEUX DANS LA MÊME
 *  > COLONNE DONNE UN CHIFFRE QUI NE DÉSIGNE RIEN.
 *
 *  CE QUI EST ÉCARTÉ, et pourquoi : `__tests__` et `node_modules` — un banc
 *  qui appelle la porte à vide n'est pas un appelant de l'app, c'est un banc.
 *  Les bancs du Gate Sweep, les instruments et le joueur du banc ne sont pas
 *  dans `src/` : ils ne se posent pas.
 *
 *  Sortie nue : 0 si aucun appelant de l'app n'appelle une porte à vide ;
 *  1 dès qu'un seul le fait (il y a alors un défaut VÉCU à instruire, pas un
 *  durcissement), ou si l'on m'a demandé une porte dont je ne trouve AUCUN
 *  appelant par aucune des deux passes — ne rien trouver n'est pas une
 *  réponse, c'est un silence, et un silence se signale.
 *
 *  Usage :  node scripts/v10/lauf4/d1-appelants-reels.mjs <objet.methode> […]
 *           node scripts/v10/lauf4/d1-appelants-reels.mjs --casse-a-vide
 *             (les 9 portes que `D-PORTE-CASSE-A-VIDE` nomme, lues dans la
 *              part d'app de M4 — jamais tapées ici)
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const SRC = path.join(RACINE, "src");
const EXCLUS = /^(__tests__|node_modules)$/;

/** Tous les fichiers de code de l'app, hors bancs. */
function fichiers(dir = SRC, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!EXCLUS.test(e.name)) fichiers(p, out); continue; }
    if (/\.(js|jsx)$/.test(e.name)) out.push(p);
  }
  return out;
}
const FICHIERS = fichiers();

/** L'appel passe-t-il quelque chose dans SA parenthèse ? On ne regarde que ce
 *  qui suit IMMÉDIATEMENT la parenthèse de CET appel.
 *
 *  Première écriture : `/\(\s*\)/` cherché dans tout le texte. Elle a rougi
 *  sur `setzenViele(saatDistanzen(), akteur)` — le « () » trouvé était celui
 *  de l'appel IMBRIQUÉ. UN MOTIF QUI CHERCHE « À VIDE » N'IMPORTE OÙ DANS LA
 *  LIGNE ACCUSE L'APPEL DU VOISIN. */
export const aVide = (texte) => /^\(\s*\)/.test(texte.slice(texte.indexOf("(")));

/** Les sites qui écrivent `<quoi>(` dans le code de l'app. `quoi` peut être
 *  `objet.methode` (la passe exacte) ou `.methode` (la passe par méthode).
 *
 *  La fenêtre est de 3 lignes : un appel de l'app tient sur une à trois
 *  lignes — mesuré, `App.jsx:11592` en tient trois. */
export function sites(quoi) {
  const out = [];
  for (const p of FICHIERS) {
    const rel = path.relative(RACINE, p);
    const lignes = fs.readFileSync(p, "utf8").split("\n");
    for (let i = 0; i < lignes.length; i++) {
      const j = lignes[i].indexOf(quoi + "(");
      if (j < 0) continue;
      // PAS DE FILTRE « DÉFINITION » ICI, ET C'EST MESURÉ. J'en avais posé un
      // — « la ligne commence par `nom(`, c'est une définition » — et IL A
      // PERDU UN VRAI APPELANT : `GeoLauf.jsx:192` écrit
      // `if (paare.length) await distanzRepository.setzenViele(paare, "geo")`,
      // et mon motif voyait le `if (` du début de ligne. La porte y était
      // appelée, pas définie.
      //   UNE STRICTURE QUI PERD DE VRAIS APPELANTS EST AUSSI FAUSSE QU'UN
      //   MOTIF QUI EN INVENTE.
      // Elle est inutile de toute façon : les deux passes cherchent soit
      // `objet.methode(`, soit `.methode(` — l'une comme l'autre portent un
      // POINT, et une définition (`async methode(`) n'en a pas.
      const texte = lignes.slice(i, i + 3).join(" ").slice(j, j + 240);
      out.push({ ort: `${rel}:${i + 1}`, texte, aVide: aVide(texte) });
    }
  }
  return out;
}

/** LA TROISIÈME PASSE, et c'est la mesure qui l'a exigée : UNE PORTE N'EST PAS
 *  TOUJOURS UNE MÉTHODE. Deux des neuf portes de `D-PORTE-CASSE-A-VIDE` sont
 *  des FONCTIONS LIBRES que l'appelant importe par leur nom —
 *  `verwaisteBaustellendatenBereinigen` (`lib/baustelleCascade.js:1796`) et
 *  `stammdatenSchreiben` (`lib/lohnsaetze.js:521`). Le `tor` du registre
 *  s'écrit alors `<fichier>.<fonction>` : le préfixe est le MODULE, pas un
 *  objet, et `objet.methode(` ne paraît nulle part. Mes deux premières passes
 *  les rendaient MUETTES — et j'ai signalé le silence au lieu de conclure, ce
 *  qui était juste, mais incomplet : le silence avait une cause nommable.
 *
 *  On ne compte un `fonction(` nu que dans un fichier qui IMPORTE ce nom —
 *  sinon n'importe quel homonyme local passerait pour un appelant de la porte.
 *  C'est la garde de cette passe, et elle est étroite exprès. */
function sitesLibres(fonction) {
  const out = [];
  const importe = new RegExp(`import\\s*\\{[^}]*\\b${fonction}\\b[^}]*\\}`);
  for (const p of FICHIERS) {
    const brut = fs.readFileSync(p, "utf8");
    if (!importe.test(brut)) continue;
    const rel = path.relative(RACINE, p);
    const lignes = brut.split("\n");
    for (let i = 0; i < lignes.length; i++) {
      if (/^\s*import\b/.test(lignes[i])) continue;      // la ligne d'import n'est pas un appel
      const m = new RegExp(`(^|[^\\w$.])${fonction}\\s*\\(`).exec(lignes[i]);
      if (!m) continue;
      const j = lignes[i].indexOf(fonction + "(", m.index) >= 0
        ? lignes[i].indexOf(fonction + "(", m.index) : m.index;
      const texte = lignes.slice(i, i + 3).join(" ").slice(j, j + 240);
      out.push({ ort: `${rel}:${i + 1}`, texte, aVide: aVide(texte) });
    }
  }
  return out;
}

/** Les trois passes d'une porte nommée `prefixe.nom`. */
export function appelants(tor) {
  const methode = String(tor).split(".").pop();
  const exacts = sites(tor);
  const vus = new Set(exacts.map((s) => s.ort));
  const parMethode = sites("." + methode).filter((s) => !vus.has(s.ort));
  // La passe libre ne sert que si la porte n'est pas une méthode : sinon elle
  // ramasserait l'appel `obj.methode(` une seconde fois sous un autre nom.
  const libres = (exacts.length || parMethode.length) ? []
    : sitesLibres(methode).filter((s) => !vus.has(s.ort));
  return { tor, methode, exacts: exacts.length ? exacts : libres, parMethode,
    parFonctionLibre: exacts.length ? [] : libres };
}

// ---- LA COURSE ---------------------------------------------------------------
function portesDuDefaut(code) {
  const f = path.join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4-PART-D-APP.jsonl");
  const lignes = fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  return [...new Set(lignes.filter((o) => o.defaut === code && o.tor).map((o) => o.tor))];
}

/** LA COURSE NE PART QUE SI ON M'A LANCÉ, JAMAIS SI ON M'IMPORTE. Première
 *  écriture : la course au corps du module — et le banc qui m'importe
 *  (`d1-22` ③) mourait sur « process.exit unexpectedly called with 1 ». Un
 *  instrument qui s'exécute à l'import n'est pas une bibliothèque, c'est un
 *  effet de bord. La forme est celle de l'outil de M4, reprise telle quelle. */
function main() {
const args = process.argv.slice(2);
const demandees = args.includes("--casse-a-vide")
  ? portesDuDefaut("D-PORTE-CASSE-A-VIDE")
  : args.filter((a) => !a.startsWith("--"));
if (!demandees.length) {
  console.log("Usage : d1-appelants-reels.mjs <objet.methode> […]   |   --casse-a-vide");
  process.exit(1);
}
console.log(`${FICHIERS.length} fichiers de l'app lus (src/, hors __tests__)\n`);
let aVideTotal = 0, muettes = 0;
for (const tor of demandees) {
  const { methode, exacts, parMethode, parFonctionLibre } = appelants(tor);
  const vides = exacts.filter((s) => s.aVide);
  aVideTotal += vides.length;
  console.log(`=== ${tor}`);
  const quelle = parFonctionLibre.length ? `FONCTION LIBRE « ${methode}( », dans les fichiers qui l'importent`
    : `EXACTE « ${tor}( »`;
  console.log(`    passe ${quelle} : ${exacts.length} appelant(s)`
    + (vides.length ? ` · DONT ${vides.length} À VIDE` : " · AUCUN à vide"));
  for (const s of exacts) console.log(`      ${s.aVide ? "À VIDE  " : "passe   "} ${s.ort}\n         ${s.texte.replace(/\s+/g, " ").slice(0, 150)}`);
  if (!exacts.length && !parMethode.length) {
    muettes++;
    console.log("    ET AUCUN SITE PAR MÉTHODE NON PLUS : je ne trouve rien, et je ne conclus rien.");
    console.log("    Ne rien trouver n'est pas « personne ne l'appelle » — l'objet peut être renommé,");
    console.log("    l'appel construit, ou la porte appelée depuis un fichier que j'écarte.");
  } else if (!exacts.length) {
    console.log(`    AUCUN appelant sous son nom entier. ${parMethode.length} site(s) portent la MÉTHODE « .${methode}( » :`);
    for (const s of parMethode) console.log(`      ${s.aVide ? "À VIDE  " : "passe   "} ${s.ort}\n         ${s.texte.replace(/\s+/g, " ").slice(0, 150)}`);
    console.log("    CES SITES NE SONT PAS COMPTÉS COMME SES APPELANTS : un nom de méthode n'est pas");
    console.log("    une porte. C'est au lot qui la porte de dire lesquels sont les siens.");
  } else if (parMethode.length) {
    console.log(`    (et ${parMethode.length} autre(s) site(s) portent la méthode « .${methode}( » sous un AUTRE objet — homonymes, non comptés)`);
  }
  console.log("");
}
console.log(`TOTAL : ${demandees.length} porte(s) · ${aVideTotal} appel(s) de l'app À VIDE · ${muettes} porte(s) dont je ne trouve aucun site`);
if (!aVideTotal && !muettes)
  console.log("AUCUN APPELANT DE L'APP N'APPELLE CES PORTES À VIDE : le trou est un DURCISSEMENT, pas un défaut vécu.");
process.exit(aVideTotal || muettes ? 1 : 0);
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) main();
