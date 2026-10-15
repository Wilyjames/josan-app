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
const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", cwd: RACINE, maxBuffer: 1 << 28 }); } catch { return null; } };
const emp = (s) => createHash("sha256").update(String(s).replace(/\r\n/g, "\n")).digest("hex").slice(0, 12);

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

function mesure(commit, datei, repoNom, nom) {
  const text = git("show", `${commit}:${datei}`);
  if (!text) return { err: `${datei} absent de ${commit}` };
  const repos = repositoriesVon(text, datei);
  const repo = repos.find((r) => r.exportName === repoNom);
  if (!repo) return { err: `${repoNom} introuvable (vus : ${repos.map((r) => r.exportName).join(", ") || "aucun"})` };
  const me = repo.methoden.find((m) => m.name === nom);
  if (!me) return { err: `${repoNom}.${nom} introuvable dans l'objet` };
  const zeilen = text.split("\n"), nz = nacktAlle(zeilen);
  const korpus = korpusVon(me, zeilen, nz, hilfsObjekte(zeilen, nz), hilfsFunktionen(zeilen, nz));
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
};

function indexe(commit, cache) {
  if (cache.has(commit)) return cache.get(commit);
  const m = new Map();
  for (const f of (git("ls-tree", "-r", "--name-only", commit, "--", "src") || "").split("\n").filter((x) => /\.jsx?$/.test(x))) {
    const text = git("show", `${commit}:${f}`);
    if (!text || !text.includes("Repository")) continue;
    let repos = []; try { repos = repositoriesVon(text, f); } catch { continue; }
    if (!repos.length) continue;
    const zeilen = text.split("\n");
    let nz, ob, fn;
    try { nz = nacktAlle(zeilen); ob = hilfsObjekte(zeilen, nz); fn = hilfsFunktionen(zeilen, nz); } catch { continue; }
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
    const text = git("show", `${RENDEMENT.apres}:${f}`);
    if (!text) continue;
    let repos = []; try { repos = repositoriesVon(text, f); } catch { continue; }
    let n = 0;
    for (const r of repos) for (const me of r.methoden) if (tors.has(`${r.exportName}.${me.name}`)) n++;
    if (n) { hotes++; dansHotes += n; }
  }
  return { portes: tors.size, immobileImmobile: ii, facadeImmobileCompoBouge: ib, facadeBouge: fb,
    nonMesurable: nm, fichiersSrcChanges: changes.length, fichiersHotes: hotes, portesDansHotes: dansHotes };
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
