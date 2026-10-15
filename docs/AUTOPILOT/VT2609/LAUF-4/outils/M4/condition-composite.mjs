#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT M4 · LA CONDITION COMPOSITE, MESURÉE AVANT D'ÊTRE ANNONCÉE
//
//  CE QUE LA COORDINATION A EXIGÉ, ET C'ÉTAIT MA PROPRE CONDITION RETOURNÉE
//  CONTRE MOI : « mesure le graphe d'appel AVANT d'annoncer le composite, et
//  si le graphe n'est pas mesurable sur tes relevés, rends-moi ça et rien
//  d'autre. » Voici la mesure. Le graphe EST mesurable, et je n'ai pas eu à
//  l'écrire : il existe depuis des semaines dans la garde partagée.
//
//  CE QUE J'AVAIS NOMMÉ. Deux instruments, deux cécités :
//    · mon `porte-inchangee.mjs` compare l'empreinte du blob du FICHIER : il
//      refuse un éveil VRAI quand un voisin bouge à 400 lignes de la porte ;
//    · le `corpsDePorte` de D2 compare le corps de la porte PAR SON NOM : il
//      ne voit pas qu'une sœur appelée par la porte a bougé — et il lit la
//      première déclaration du nom, qui est souvent celle de `kv`.
//  Le composite honnête demandait : LA PORTE IMMOBILE **ET** SON GRAPHE
//  D'APPEL IMMOBILE. Je l'ai nommé sans le construire, et c'était la bonne
//  conduite : il était déjà construit.
//
//  CE QUE JE PRENDS AU LIEU DE LE REFAIRE — et le prédicat est de K1, nommé
//  ce matin sur un autre terrain : **ce n'est ni la déclaration ni
//  l'assemblage, c'est L'APPEL.** `korpusVon` (`scripts/v10/gardes/gate-sweep.mjs`)
//  assemble exactement cela : la façade de la porte, PLUS le corps des
//  méthodes de l'objet local qu'elle appelle, PLUS un second niveau dans le
//  MÊME objet, PLUS jusqu'à six fonctions du module qu'elle appelle. Et
//  `repositoriesVon` (`g8-bildschirm-je-tuer.mjs`) résout la porte par
//  l'OBJET que `seriellesRepository` reçoit — donc **l'homonyme de `kv` ne
//  peut pas être pris pour la porte.** Les deux défauts tombent d'un coup, et
//  aucun des deux correctifs n'est de moi.
//
//  LA BORNE, DÉCLARÉE PARCE QU'ELLE EXISTE. `korpusVon` ne remonte pas la
//  maison : un niveau d'objets, un second dans le même objet, six fonctions
//  de module au plus. Ce n'est donc PAS le graphe d'appel complet — c'est le
//  graphe À LA PROFONDEUR QUE LA GARDE PARTAGÉE MESURE DÉJÀ. Je ne promets
//  pas davantage, et un composite vert ici ne vaut que jusqu'à cette borne.
//
//  LES QUATRE RÉSULTATS POSSIBLES, et seul le premier autorise « éveil » :
//    FAÇADE immobile · COMPOSITE immobile → la condition tient
//    FAÇADE immobile · COMPOSITE a bougé  → UNE SŒUR APPELÉE A BOUGÉ : la
//                                           règle de l'éveil ne s'applique
//                                           pas, et c'est précisément ce que
//                                           ni son outil ni le mien ne voyait
//    FAÇADE a bougé                       → PORTE BOUGÉE, sans discussion
//    non mesurable                        → dit, jamais deviné
//
//  LE COÛT, PARCE QU'UNE PAIRE A NOMMÉ LA FORME AVANT DE ME LA MONTRER.
//  D2 s'est appliqué la règle à elle-même d'abord : « pas une clause fausse,
//  une clause qui paie trois fois la même mesure » — elle a coupé son banc de
//  47,5 s à 19,4 s (−68 %) en partageant UNE exécution au lieu de trois
//  identiques, 22 assertions sur 22 gardées. Je l'ai cherchée chez moi avec un
//  `git` instrumenté (un shim qui journalise son argv et `exec` le vrai, donc
//  l'outil tourne NON MODIFIÉ), et elle y était DEUX fois :
//    ① LES CAS. Les quatre éveils partagent la MÊME porte au MÊME commit
//       d'arrivée. `mesure(225584301, lohnexport.js, lohnExportRepository,
//       hinterlegen)` tournait QUATRE fois pour rendre quatre fois les deux
//       mêmes empreintes. Mesuré : `225584301:…/lohnexport.js` lu 5 fois,
//       `…/bestaetigung/repository.js` 3 fois.
//    ② LE RENDEMENT, et c'est la grosse. `indexe(avant)` et `indexe(apres)`
//       lisaient `src` PAR CHEMIN. Entre les deux commits 94 fichiers
//       changent sur ~3 100 : pour les ~97 % restants les deux lectures
//       rendent LE MÊME BLOB, et je payais deux fois le parse et `korpusVon`
//       sur un texte identique.
//  LE REMÈDE EST MA PROPRE RÈGLE RETOURNÉE SUR MON COÛT : comparer le BLOB,
//  jamais le chemin. Les mémos sont donc clefées par le blob — et le chemin
//  reste dans la clef du parse parce que `repositoriesVon` le reçoit, et qu'un
//  même blob à deux chemins ne doit pas partager son verdict.
//
//  CE QUE LE REMÈDE NE CHANGE PAS, ET C'EST DIT D'ABORD : AUCUN VERDICT. La
//  mémo rend l'objet d'un calcul PUR DU TEXTE. Les cinq cas et les six nombres
//  du rendement sont déclarés dans ce fichier, et il ROUGIT si l'un bouge.
//  C'est la preuve, pas ma parole.
//
//  CE QUI N'EST PAS À MOI, DIT POUR CELLE QUI TIENT LA GARDE PARTAGÉE :
//  `repositoriesVon` appelle `nacktAlle(zeilen)` en interne
//  (`g8-bildschirm-je-tuer.mjs:197`) et ne le rend pas ; tout appelant qui a
//  ensuite besoin de `nz` le REPAIE. Je ne touche pas ce fichier : je le nomme.
//
//  USAGE  node outils/M4/condition-composite.mjs
//  EXIT   0 si chaque cas déclaré rend ce qui est publié ; 1 à la moindre
//         dérive. Un instrument refuse.
// ============================================================
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { repositoriesVon, nacktAlle } from "../../../../../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import { korpusVon, hilfsObjekte, hilfsFunktionen } from "../../../../../../scripts/v10/gardes/gate-sweep.mjs";
import { entree, entreeDisque, poser } from "./herkunft.mjs";

const RACINE = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
let appelsGit = 0;   // compté et DÉCLARÉ : la paire est à révisions FIXES, donc déterministe.
const git = (...a) => { appelsGit++; try { return execFileSync("git", a, { encoding: "utf8", cwd: RACINE, maxBuffer: 1 << 28 }); } catch { return null; } };
const emp = (s) => createHash("sha256").update(String(s).replace(/\r\n/g, "\n")).digest("hex").slice(0, 12);

// ── UNE LECTURE, UN PARSE, UNE FOIS PAR BLOB (voir « LE COÛT » en tête) ──
// Deux mémos séparées, et cette séparation n'est pas de l'élégance : `indexe`
// filtre sur `includes("Repository")` AVANT de parser, le recensement des
// hôtes ne filtre pas. Une seule mémo mêlerait les deux et un hôte filtré
// réapparaîtrait comme « sans porte ». La lecture, elle, est partagée par les
// deux.
const TEXTE = new Map();
function texte(blob) {
  if (TEXTE.has(blob)) return TEXTE.get(blob);
  const t = git("cat-file", "-p", blob);
  TEXTE.set(blob, t);
  return t;
}
const PARSE = new Map();
function parse(blob, datei, text) {
  const cle = `${blob}\0${datei}`;
  if (PARSE.has(cle)) return PARSE.get(cle);
  let v = null;
  try {
    const repos = repositoriesVon(text, datei);
    const zeilen = text.split("\n");
    const nz = nacktAlle(zeilen);
    v = { repos, zeilen, nz, ob: hilfsObjekte(zeilen, nz), fn: hilfsFunktionen(zeilen, nz) };
  } catch { v = null; }
  PARSE.set(cle, v);
  return v;
}
const BLOBS = new Map();   // commit → Map(chemin → blob) pour `src/**/*.js(x)`
function blobs(commit) {
  if (BLOBS.has(commit)) return BLOBS.get(commit);
  const m = new Map();
  for (const l of (git("ls-tree", "-r", commit, "--", "src") || "").split("\n")) {
    const mt = /^\d+ blob ([0-9a-f]{40})\t(.+)$/.exec(l);
    if (mt && /\.jsx?$/.test(mt[2])) m.set(mt[2], mt[1]);
  }
  BLOBS.set(commit, m);
  return m;
}
// L'arbre déjà lu quand il l'est ; sinon UN `rev-parse`, pas un arbre entier.
function blobDe(commit, datei) {
  if (BLOBS.has(commit)) { const b = BLOBS.get(commit).get(datei); if (b) return b; }
  const r = git("rev-parse", `${commit}:${datei}`);
  return r && /^[0-9a-f]{40}$/.test(r.trim()) ? r.trim() : null;
}

// ── LES CAS, DÉCLARÉS AVANT LA MESURE ────────────────────────
// Les quatre éveils bornés dans `M4-EVEILS.md`, chacun avec SA paire de
// commits (celle que l'ancêtrie de `l4c-d2` donne pour son jour), et le cas
// prouvé de `M4-CONTRE-MESURE-OUTIL-D2.md` comme TÉMOIN : lui, le composite
// DOIT bouger. Un outil dont tous les cas vont dans le même sens ne prouve
// pas qu'il sait dire non.
const CAS = [
  { quoi: "éveil 2026-11-26", datei: "src/modules/dateien/lohnexport.js", repo: "lohnExportRepository", nom: "hinterlegen",
    avant: "b78be1761", apres: "225584301", attendu: "FAÇADE immobile · COMPOSITE immobile" },
  { quoi: "éveil 2026-12-04", datei: "src/modules/dateien/lohnexport.js", repo: "lohnExportRepository", nom: "hinterlegen",
    avant: "27219d975", apres: "225584301", attendu: "FAÇADE immobile · COMPOSITE immobile" },
  { quoi: "éveil 2026-12-06", datei: "src/modules/dateien/lohnexport.js", repo: "lohnExportRepository", nom: "hinterlegen",
    avant: "d105fba55", apres: "225584301", attendu: "FAÇADE immobile · COMPOSITE immobile" },
  { quoi: "éveil 2026-12-16", datei: "src/modules/dateien/lohnexport.js", repo: "lohnExportRepository", nom: "hinterlegen",
    avant: "3fe5969a0", apres: "225584301", attendu: "FAÇADE immobile · COMPOSITE immobile" },
  { quoi: "TÉMOIN (cas prouvé)", datei: "src/modules/bestaetigung/repository.js", repo: "bestaetigungRepository", nom: "antwort",
    avant: "b78be1761", apres: "225584301", attendu: "FAÇADE a bougé" },
];

// Mémo par BLOB + porte : les quatre éveils partagent la même, et payaient
// quatre fois. L'erreur « absent de <commit> » n'est PAS mémo-isée : elle
// nomme le commit, et la mémo ne le connaît pas.
const MESURES = new Map();
function mesure(commit, datei, repoNom, nom) {
  const blob = blobDe(commit, datei);
  if (!blob) return { err: `${datei} absent de ${commit}` };
  const cle = `${blob}\0${datei}\0${repoNom}.${nom}`;
  if (MESURES.has(cle)) return MESURES.get(cle);
  const v = mesureBlob(blob, datei, repoNom, nom);
  MESURES.set(cle, v);
  return v;
}
function mesureBlob(blob, datei, repoNom, nom) {
  const text = texte(blob);
  if (!text) return { err: `blob ${blob.slice(0, 12)} illisible (${datei})` };
  const u = parse(blob, datei, text);
  const repos = u ? u.repos : [];
  const repo = repos.find((r) => r.exportName === repoNom);
  if (!repo) return { err: `${repoNom} introuvable (vus : ${repos.map((r) => r.exportName).join(", ") || "aucun"})` };
  const me = repo.methoden.find((m) => m.name === nom);
  if (!me) return { err: `${repoNom}.${nom} introuvable dans l'objet` };
  const { zeilen, nz, ob, fn } = u;
  const korpus = korpusVon(me, zeilen, nz, ob, fn);
  const fassade = korpus.filter((z) => !z.seg).map((z) => z.code).join("\n");
  return {
    fassade: emp(fassade), nF: fassade.split("\n").length,
    compo: emp(korpus.map((z) => z.code).join("\n")), nC: korpus.length,
    segs: new Set(korpus.filter((z) => z.seg).map((z) => z.seg)).size,
  };
}

// ── LE RENDEMENT, DÉCLARÉ AVANT D'ÊTRE REDÉRIVÉ (option --rendement) ──
// Un instrument dont on ne mesure pas le rendement est une opinion outillée.
// Ces nombres sont ceux que je publie ; la dérivation ne les lit pas.
const RENDEMENT = {
  avant: "3fe5969a0", apres: "225584301",
  portes: 559, immobileImmobile: 511, facadeImmobileCompoBouge: 0, facadeBouge: 1, nonMesurable: 47,
  fichiersSrcChanges: 94, fichiersHotes: 2, portesDansHotes: 19,
  // LE COÛT, DÉCLARÉ COMME UN RÉSULTAT. La paire et les cinq cas sont à
  // révisions FIXES, donc ce nombre est déterministe et il peut ROUGIR.
  //   avant le partage : 6 339 appels git · mur 50,1 / 51,0 / 52,1 s
  //   après            : 3 237 appels git · mur 24,0 / 25,1 / 23,1 s
  //                      soit −49,0 % d'appels et −53 % de mur (médianes 51,0 → 24,0)
  // TROIS COURSES CHACUN, ET AUCUN MUR SOUS INSTRUMENT. Ma première mesure
  // d'après était 31,0 s — elle tournait SOUS LE SHIM, qui ajoute un `sh` et
  // un `exec` par appel : 3 237 processus de plus. C'est la correction n° 11
  // qui se reproduit à l'échelle d'une minute : un mur n'est pas une propriété
  // du programme, c'est une propriété du programme ET DE CE QUI L'OBSERVE.
  // Les 3 237 du shim comptent DEUX `rev-parse --show-toplevel` faits hors de
  // ce compteur : celui d'ici et celui de `herkunft.mjs` à l'import. 3 235 + 2.
  appelsGit: 3235,
};

function indexe(commit, cache) {
  if (cache.has(commit)) return cache.get(commit);
  const m = new Map();
  for (const [f, blob] of blobs(commit)) {
    const text = texte(blob);
    if (!text || !text.includes("Repository")) continue;
    const u = parse(blob, f, text);
    if (!u || !u.repos.length) continue;
    const { repos, zeilen, nz, ob, fn } = u;
    for (const r of repos) for (const me of r.methoden) {
      let k; try { k = korpusVon(me, zeilen, nz, ob, fn); } catch { continue; }
      const fa = k.filter((z) => !z.seg).map((z) => z.code).join("\n");
      m.set(`${r.exportName}.${me.name}`, { f, fassade: emp(fa), compo: emp(k.map((z) => z.code).join("\n")) });
    }
  }
  cache.set(commit, m);
  return m;
}

function rendement() {
  const BASE = "docs/AUTOPILOT/VT2609/LAUF-4";
  const tors = new Map();
  for (const f of (git("ls-tree", "-r", "--name-only", RENDEMENT.apres, "--", BASE) || "").split("\n").filter((x) => /BEWEIS-BANC-.*\.jsonl$/.test(x)))
    for (const l of (git("show", `${RENDEMENT.apres}:${f}`) || "").split("\n")) {
      if (!l.trim()) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      if (o.tor) tors.set(o.tor, (tors.get(o.tor) || 0) + 1);
    }
  const cache = new Map();
  const A = indexe(RENDEMENT.avant, cache), B = indexe(RENDEMENT.apres, cache);
  let ii = 0, ib = 0, fb = 0, nm = 0;
  for (const [tor] of tors) {
    const a = A.get(tor), b = B.get(tor);
    if (!a || !b) { nm++; continue; }
    if (a.fassade !== b.fassade) { fb++; continue; }
    if (a.compo !== b.compo) { ib++; continue; }
    ii++;
  }
  const changes = (git("diff", "--name-only", RENDEMENT.avant, RENDEMENT.apres, "--", "src") || "").split("\n").filter(Boolean);
  let hotes = 0, dansHotes = 0;
  for (const f of changes) {
    const blob = blobDe(RENDEMENT.apres, f);
    if (!blob) continue;
    const text = texte(blob);
    if (!text) continue;
    const u = parse(blob, f, text);
    if (!u) continue;
    const repos = u.repos;
    let n = 0;
    for (const r of repos) for (const me of r.methoden) if (tors.has(`${r.exportName}.${me.name}`)) n++;
    if (n) { hotes++; dansHotes += n; }
  }
  return { portes: tors.size, immobileImmobile: ii, facadeImmobileCompoBouge: ib, facadeBouge: fb,
    nonMesurable: nm, fichiersSrcChanges: changes.length, fichiersHotes: hotes, portesDansHotes: dansHotes,
    appelsGit };
}

let rouge = 0;
const verdicts = {};
let rendu = null;
console.log("LA CONDITION COMPOSITE — la porte immobile ET son graphe d'appel immobile");
console.log("  graphe = `korpusVon` de la garde partagée : un niveau d'objets, un second dans");
console.log("  le même objet, six fonctions de module au plus. BORNE DÉCLARÉE, pas le graphe entier.");
console.log("  porte résolue par `repositoriesVon` → par l'OBJET, donc l'homonyme de `kv` est exclu.");
console.log("");
for (const c of CAS) {
  const a = mesure(c.avant, c.datei, c.repo, c.nom), b = mesure(c.apres, c.datei, c.repo, c.nom);
  console.log(`${c.quoi}   ${c.repo}.${c.nom}`);
  if (a.err || b.err) { console.log(`   NON MESURABLE  ${a.err || b.err}`); rouge++; continue; }
  const fIm = a.fassade === b.fassade, cIm = a.compo === b.compo;
  const verdict = !fIm ? "FAÇADE a bougé" : cIm ? "FAÇADE immobile · COMPOSITE immobile" : "FAÇADE immobile · COMPOSITE a bougé";
  console.log(`   ${c.avant} → ${c.apres}`);
  console.log(`   FAÇADE     ${a.fassade} → ${b.fassade}   (${a.nF} → ${b.nF} lignes)`);
  console.log(`   COMPOSITE  ${a.compo} → ${b.compo}   (${a.nC} → ${b.nC} lignes, ${a.segs} → ${b.segs} délégations suivies)`);
  console.log(`   ${verdict}`);
  verdicts[c.quoi] = verdict;
  if (verdict !== c.attendu) { console.log(`   DÉRIVE  attendu « ${c.attendu} »`); rouge++; }
}
console.log("");
if (rouge) {
  console.log(`ROUGE  ${rouge} cas ne rend plus ce qui est publié. Refaire la mesure avant de citer le rapport.`);
  process.exit(1);
}
console.log("Les quatre éveils passent la condition FORTE, et le témoin la fait tomber.");
console.log("Le composite ne les sauve pas par complaisance : il sait dire non, et il le dit.");

// ── LE RENDEMENT : la question qui décide si ce composite mérite d'exister.
if (process.argv.includes("--rendement")) {
  console.log("");
  console.log(`LE RENDEMENT   paire NOMMÉE ${RENDEMENT.avant} → ${RENDEMENT.apres}  (quelques minutes)`);
  const r = rendement();
  rendu = r;
  console.log(`  portes du relevé                        ${r.portes}`);
  console.log(`  FAÇADE immobile · COMPOSITE immobile    ${r.immobileImmobile}`);
  console.log(`  FAÇADE immobile · COMPOSITE A BOUGÉ     ${r.facadeImmobileCompoBouge}   <- ce que le composite AJOUTE`);
  console.log(`  FAÇADE a bougé                          ${r.facadeBouge}`);
  console.log(`  non mesurable (porte non indexée)       ${r.nonMesurable}`);
  console.log(`  fichiers src/ changés                   ${r.fichiersSrcChanges}`);
  console.log(`  dont HÉBERGEANT une porte du relevé     ${r.fichiersHotes}   (${r.portesDansHotes} portes)`);
  console.log(`  appels git de la course entière          ${r.appelsGit}   (le COÛT, déclaré comme le reste)`);
  for (const [quoi, vu, dit] of Object.entries(r).map(([k, v]) => [k, v, RENDEMENT[k]]))
    if (vu !== dit) { console.log(`  DÉRIVE  ${quoi} : déclaré ${dit}, redérivé ${vu}`); rouge++; }
  console.log("");
  console.log("  CE QUE CE ZÉRO VEUT DIRE, ET JE LE DIS CONTRE MOI : sur la seule paire NOMMÉE");
  console.log("  où les deux relevés existent, le composite n'ajoute AUCUN verdict. Il est");
  console.log("  mesurable, borné, et son rendement est NUL ici. Je ne l'impose donc à personne.");
  console.log("  Et mon exposition de 225 portes / 2 214 gestes ne rend, sur cette paire, QU'UN");
  console.log("  SEUL verdict faux — celui du témoin. Le grand nombre était l'exposition ; le");
  console.log("  petit est la faute. C'est ma règle, appliquée à ma propre trouvaille du matin.");
}

// ── POSER LE RÉSULTAT, pour qu'une garde RAPIDE puisse le vérifier.
//  La voie est de K12 : la garde lente pose, la garde rapide vérifie la
//  PROVENANCE. Et les entrées qui comptent ici sont les deux gardes
//  partagées — `gate-sweep.mjs` et `g8-bildschirm-je-tuer.mjs` — parce que
//  ce sont elles qui BOUGENT : son correctif de `hilfsFunktionen` a fait
//  passer le composite du témoin de 121 à 136 lignes. Une pose aurait rougi
//  ce jour-là ; elle rougira la prochaine fois.
if (process.argv.includes("--poser")) {
  const ICI = "docs/AUTOPILOT/VT2609/LAUF-4/outils/M4";
  const entrees = [
    // SUR LE DISQUE, pas selon HEAD : une pose est produite par l'arbre de
    // travail, et empreindre `HEAD:<chemin>` faisait rougir la garde sur son
    // propre dépôt (le piège de la tête, revenu déguisé — voir `herkunft.mjs`).
    entreeDisque("scripts/v10/gardes/gate-sweep.mjs"),
    entreeDisque("scripts/v10/gardes/g8-bildschirm-je-tuer.mjs"),
    entreeDisque(`${ICI}/condition-composite.mjs`),
    entreeDisque(`${ICI}/herkunft.mjs`),
    ...[...new Set(CAS.flatMap((c) => [`${c.avant}|${c.datei}`, `${c.apres}|${c.datei}`]))]
      .map((x) => entree(x.split("|")[0], x.split("|")[1])),
  ];
  const bloc = poser(`${RACINE}/${ICI}/POSE-M4-CONDITION-COMPOSITE.json`, {
    outil: "condition-composite.mjs",
    commande: `node ${ICI}/condition-composite.mjs --rendement --poser`,
    pose: { verdicts, rendement: rendu },
    fenster: { avant: RENDEMENT.avant, apres: RENDEMENT.apres },
    entrees,
  });
  console.log("");
  console.log(`POSÉ   ${ICI}/POSE-M4-CONDITION-COMPOSITE.json`);
  console.log(`       ${bloc.herkunft.gelesen.dateien} entrées, ${bloc.herkunft.gelesen.bytes} octets, empreintes sur LES FICHIERS LUS`);
}

if (rouge) {
  console.log("");
  console.log(`ROUGE  ${rouge} dérive(s) sur le rendement déclaré.`);
  process.exit(1);
}
console.log("");
console.log("VERT");
process.exit(0);
