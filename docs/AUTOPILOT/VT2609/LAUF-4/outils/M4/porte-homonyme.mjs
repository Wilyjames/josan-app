#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT M4 · LE NOM D'UNE PORTE N'EST PAS SON ADRESSE
//
//  CE QUE CET OUTIL NE CASSE PAS, ET IL FAUT LE LIRE D'ABORD.
//  La méthode de D2 est juste et sa conclusion tient : sans sa condition,
//  « éveil » serait prononcé sur TOUTES les bascules au lieu d'une petite
//  minorité. Je l'ai fait tourner ailleurs que chez elle et j'ai obtenu la
//  même conclusion avec des chiffres plus écrasants encore. Rien ici ne
//  touche à cela. Ce qui suit touche à UNE LIGNE de son extraction.
//
//  LE DÉFAUT, EN UNE PHRASE. `corpsDePorte(source, nom)` prend la PREMIÈRE
//  déclaration de `nom` dans le fichier. Or dans ce dépôt une porte porte
//  presque toujours son nom DEUX FOIS dans son propre fichier : une fois
//  dans l'objet `kv` (la couche de stockage), une fois dans l'objet
//  `_<dépôt>Roh` (la porte que le banc appelle). La première déclaration est
//  donc très souvent LA MAUVAISE.
//
//  ET C'EST MON PROPRE 25 % DE CITATIONS DE FAÇADE, VU DEPUIS L'AUTRE CÔTÉ.
//  La façade `async X(a) { return kv.X(a); }` qui m'a fait citer 23 lignes
//  sur 92 au mauvais endroit est le MÊME fait de structure : le nom existe
//  en double. Il a piégé ma citation à la main ; il piège son extraction
//  automatique. Un seul fait, deux instruments.
//
//  LE CAS PROUVÉ, et il est le plus gros de son relevé :
//    src/modules/bestaetigung/repository.js
//      :137  `async antwort(...)`  dans l'objet `kv`              ← lue
//      :303  `async antwort(args)` dans `_bestaetigungRepositoryRoh`
//      :454  `export const bestaetigungRepository = seriellesRepository(
//                CONF2_KEY, _bestaetigungRepositoryRoh, …)`       ← la porte
//    Entre `b78be1761` et `225584301`, la porte :303 CHANGE (un `schichtKey`
//    ajouté à la notification) et `kv.antwort` ne change pas. Son outil lit
//    `kv.antwort`, conclut « corps immobile », et rend INDÉTERMINÉ là où le
//    verdict juste est PORTE BOUGÉE.
//
//  ET LE SENS DE L'ERREUR EST L'INVERSE DE CELUI QU'ON CRAINDRAIT :
//  sa PROSE disait « un vrai correctif de D1 » et son INSTRUMENT disait
//  « indéterminé ». La prose avait raison. C'est le seul endroit de la nuit
//  où j'ai vu un rapport battre son propre instrument.
//
//  CE QUE CET OUTIL MESURE, ET CE QU'IL REFUSE DE DIRE.
//   ① L'EXPOSITION : combien de portes du relevé portent un homonyme dans
//      leur propre fichier. C'est une EXPOSITION, PAS UN COMPTE DE VERDICTS
//      FAUX : son outil ne se trompe que si, en plus, l'une des deux
//      déclarations bouge et l'autre pas. Je ne convertis pas 225 en 225
//      erreurs, comme j'ai refusé de convertir 183 en 183 défauts.
//   ② LE CAS PROUVÉ : la démonstration ci-dessus, refaite à chaque exécution.
//      Si elle cesse de tenir, l'outil ROUGIT au lieu de me laisser citer
//      une preuve morte.
//
//  LE REMÈDE, ET IL EST DE SA PROPRE MAIN. Son `fichierDePorte` « EXIGE un
//  hit unique plutôt que de deviner » — entre FICHIERS. Il suffit de
//  descendre la même exigence d'un cran, DANS le fichier : si le nom a plus
//  d'une déclaration, rendre INDÉTERMINÉ ; ou mieux, borner la recherche à
//  l'objet que `seriellesRepository` reçoit.
//
//  USAGE  node outils/M4/porte-homonyme.mjs [--rev origin/l4c-d2]
//  EXIT   0 si l'exposition déclarée se retrouve ET si le cas prouvé tient ;
//         1 sinon. Un instrument refuse.
// ============================================================
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const RACINE = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", cwd: RACINE, maxBuffer: 1 << 28 }); } catch { return null; } };
const empreinte = (s) => createHash("sha256").update(String(s).replace(/\r\n/g, "\n")).digest("hex").slice(0, 12);
const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d; };

// ── CE QUE J'AI MESURÉ, DÉCLARÉ AVANT D'ÊTRE REDÉRIVÉ ────────
// La dérivation plus bas ne lit JAMAIS ces nombres : elle les recalcule et
// les compare. (La règle est de K12 ; la moitié qui manquait à la mienne
// aussi : la commande doit tourner ailleurs que chez celui qui l'a écrite.)
const DECLAREE = {
  rev: "origin/l4c-d2",
  portes: 559,
  uniques: 293,
  homonymes: 225,
  gestesHomonymes: 2214,
  nonResolues: 41,
};

// ── LE CAS PROUVÉ, DÉCLARÉ EN FRAGMENTS, SANS NUMÉRO DE LIGNE ─
// Pas de `:137`, pas de `:303` : un numéro sans sa tête n'est pas une
// citation. On cite le TEXTE, et on compte les déclarations.
const CAS = {
  fichier: "src/modules/bestaetigung/repository.js",
  nom: "antwort",
  tor: "bestaetigungRepository.antwort",
  avant: "b78be1761",
  apres: "225584301",
  fragmentKv: "const kv = {",
  fragmentPorte: "const _bestaetigungRepositoryRoh = {",
  fragmentExport: "export const bestaetigungRepository = seriellesRepository(",
};

/** Appariement qui saute chaînes et commentaires. (La mécanique est celle de
 *  D2 ; je la redis ici plutôt que d'en garder une copie de son fichier —
 *  un outil qui existe en deux copies ne se corrige pas, il se contredit. */
function apparier(src, depart, ouvrant, fermant) {
  let p = 0, chaine = null, comm = null;
  for (let i = depart; i < src.length; i++) {
    const c = src[i], d = src[i + 1];
    if (comm === "l") { if (c === "\n") comm = null; continue; }
    if (comm === "b") { if (c === "*" && d === "/") { comm = null; i++; } continue; }
    if (chaine) { if (c === "\\") { i++; continue; } if (c === chaine) chaine = null; continue; }
    if (c === "/" && d === "/") { comm = "l"; i++; continue; }
    if (c === "/" && d === "*") { comm = "b"; i++; continue; }
    if (c === '"' || c === "'" || c === "`") { chaine = c; continue; }
    if (c === ouvrant) p++; else if (c === fermant) { p--; if (p === 0) return i; }
  }
  return -1;
}

/** TOUTES les déclarations de `nom` qui sont vraiment une fonction.
 *  Le troisième filtre est celui qui me manquait au premier essai :
 *  `antwort: (rueck && rueck.antwort) || null` n'est pas une déclaration,
 *  c'est une valeur. Il exige donc `=>` après la parenthèse fermante.
 *  (Il a changé un EXEMPLE et aucun TOTAL — je le dis parce que c'est le
 *  genre de raffinement dont on croit toujours qu'il déplace les chiffres.) */
export function declarations(src, nom) {
  const out = [];
  for (const re of [new RegExp(`async\\s+${nom}\\s*\\(`, "g"), new RegExp(`\\bfunction\\s+${nom}\\s*\\(`, "g")]) {
    let m; while ((m = re.exec(src))) out.push(m.index);
  }
  const re3 = new RegExp(`\\b${nom}\\s*:\\s*(async\\s*)?\\(`, "g");
  let m;
  while ((m = re3.exec(src))) {
    const par = src.indexOf("(", m.index);
    const fin = apparier(src, par, "(", ")");
    if (fin > -1 && /^\s*=>/.test(src.slice(fin + 1, fin + 6))) out.push(m.index);
  }
  return [...new Set(out)].sort((a, b) => a - b);
}

/** Le corps borné à partir d'une déclaration donnée — paramétrage sauté. */
function corpsDepuis(src, debut) {
  const par = src.indexOf("(", debut);
  if (par < 0) return null;
  const finPar = apparier(src, par, "(", ")");
  if (finPar < 0) return null;
  const ouvre = src.indexOf("{", finPar);
  if (ouvre < 0) return null;
  const ferme = apparier(src, ouvre, "{", "}");
  return ferme < 0 ? null : src.slice(debut, ferme + 1);
}

const estBanc = (f) => /(^|\/)__tests__\//.test(f) || /\.test\.[jt]sx?$/.test(f);

function principal() {
  const rev = arg("rev", DECLAREE.rev);
  const BASE = "docs/AUTOPILOT/VT2609/LAUF-4";
  let rouge = 0;

  // ── ② LE CAS PROUVÉ D'ABORD : une preuve morte ne doit pas être citée.
  console.log("LE CAS PROUVÉ");
  const sa = git("show", `${CAS.avant}:${CAS.fichier}`);
  const sp = git("show", `${CAS.apres}:${CAS.fichier}`);
  if (!sa || !sp) { console.log(`  ROUGE  ${CAS.fichier} absent de ${CAS.avant} ou ${CAS.apres}`); rouge++; }
  else {
    for (const [quoi, frag] of [["kv", CAS.fragmentKv], ["porte", CAS.fragmentPorte], ["export", CAS.fragmentExport]]) {
      if (!sp.includes(frag)) { console.log(`  ROUGE  le fragment « ${frag} » (${quoi}) ne se retrouve plus`); rouge++; }
    }
    const da = declarations(sa, CAS.nom), dp = declarations(sp, CAS.nom);
    console.log(`  ${CAS.tor}   déclarations de « ${CAS.nom} » : ${da.length} → ${dp.length}`);
    if (dp.length < 2) { console.log("  ROUGE  l'homonyme a disparu : la démonstration ne tient plus."); rouge++; }
    else {
      // la PREMIÈRE déclaration — celle que lit un outil qui ne refuse pas
      const e1a = empreinte(corpsDepuis(sa, da[0]) || ""), e1p = empreinte(corpsDepuis(sp, dp[0]) || "");
      // la porte RÉELLE : la déclaration qui tombe dans l'objet `_…Roh`
      const iRoh = sp.indexOf(CAS.fragmentPorte), iRohA = sa.indexOf(CAS.fragmentPorte);
      const vraieP = dp.find((i) => i > iRoh), vraieA = da.find((i) => i > iRohA);
      const e2a = empreinte(corpsDepuis(sa, vraieA) || ""), e2p = empreinte(corpsDepuis(sp, vraieP) || "");
      console.log(`  PREMIÈRE déclaration (kv)     ${e1a} → ${e1p}   ${e1a === e1p ? "IMMOBILE" : "a bougé"}`);
      console.log(`  PORTE RÉELLE (_…Roh)          ${e2a} → ${e2p}   ${e2a === e2p ? "immobile" : "A BOUGÉ"}`);
      if (e1a === e1p && e2a !== e2p) {
        console.log("  TENU   la première déclaration est immobile ET la porte réelle a bougé :");
        console.log("         un outil qui lit la première rend INDÉTERMINÉ là où le verdict est PORTE BOUGÉE.");
      } else {
        console.log("  ROUGE  la démonstration ne tient plus dans cet arbre — ne pas la citer.");
        rouge++;
      }
    }
  }

  // ── ① L'EXPOSITION, REDÉRIVÉE SANS LIRE `DECLAREE`.
  console.log("");
  console.log(`L'EXPOSITION   (relevé lu dans ${rev})`);
  const fichiers = (git("ls-tree", "-r", "--name-only", rev, "--", BASE) || "").split("\n").filter((f) => /BEWEIS-BANC-.*\.jsonl$/.test(f));
  const tors = new Map();
  for (const f of fichiers) {
    for (const l of (git("show", `${rev}:${f}`) || "").split("\n")) {
      if (!l.trim()) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      if (o.tor) tors.set(o.tor, (tors.get(o.tor) || 0) + 1);
    }
  }
  const cache = new Map();
  const source = (f) => { if (!cache.has(f)) cache.set(f, git("show", `${rev}:${f}`)); return cache.get(f); };
  let uniques = 0, homonymes = 0, gestesHomonymes = 0, nonResolues = 0;
  const exemples = [];
  for (const [tor, n] of tors) {
    const nom = tor.split(".").pop(), depot = tor.split(".")[0];
    const cands = (git("grep", "-l", "-E", `(async +${nom} *\\(|function +${nom} *\\(|${nom} *: *(async *)?\\()`, rev, "--", "src") || "")
      .split("\n").filter(Boolean).map((x) => x.replace(/^[^:]*:/, "")).filter((f) => !estBanc(f));
    let fichier = cands.length === 1 ? cands[0] : null;
    if (!fichier) {
      const serre = cands.filter((f) => { const t = source(f); return t && new RegExp(`export (const|function|async function) ${depot}\\b`).test(t); });
      if (serre.length === 1) fichier = serre[0];
    }
    if (!fichier) { nonResolues++; continue; }
    const k = declarations(source(fichier) || "", nom).length;
    if (k > 1) { homonymes++; gestesHomonymes += n; if (exemples.length < 5) exemples.push(`${tor}  ${k} déclarations  ${fichier}  (${n} gestes)`); }
    else uniques++;
  }
  console.log(`  portes distinctes             ${tors.size}`);
  console.log(`  nom UNIQUE dans son fichier   ${uniques}`);
  console.log(`  nom HOMONYME                  ${homonymes}   → ${gestesHomonymes} gestes exposés`);
  console.log(`  fichier non résolu            ${nonResolues}`);
  for (const l of exemples) console.log(`   ex. ${l}`);
  console.log("  EXPOSITION, PAS COMPTE D'ERREURS : son outil ne se trompe que si en plus");
  console.log("  l'une des deux déclarations bouge et l'autre pas. Un seul cas est PROUVÉ.");

  console.log("");
  const paires = [["portes", tors.size, DECLAREE.portes], ["uniques", uniques, DECLAREE.uniques],
    ["homonymes", homonymes, DECLAREE.homonymes], ["gestes exposés", gestesHomonymes, DECLAREE.gestesHomonymes],
    ["non résolues", nonResolues, DECLAREE.nonResolues]];
  for (const [quoi, vu, dit] of paires) {
    if (vu !== dit) { console.log(`DÉRIVE  ${quoi} : déclaré ${dit}, redérivé ${vu}`); rouge++; }
  }
  if (rouge) {
    console.log(`ROUGE   ${rouge} écart(s) — mes chiffres publiés ne décrivent plus cet arbre. Les refaire avant de les citer.`);
    process.exit(1);
  }
  console.log("VERT    le cas prouvé tient, et l'exposition redérivée est celle qui est publiée.");
  process.exit(0);
}

principal();
