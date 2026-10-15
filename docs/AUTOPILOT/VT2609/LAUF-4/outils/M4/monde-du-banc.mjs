#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT M4 · LE MONDE D'UN BANC, DÉCLARÉ — pour qu'un banc daté
//  dise « LE MONDE A BOUGÉ » au lieu de « contrôle absent »
//
//  CE QUI L'A RENDU NÉCESSAIRE, ET C'ÉTAIT UN ROUGE DE MOI.
//  `m4-rejeu-des-presumes` porté sur ma branche rend 16 verts et UN rouge :
//    « contrôle IDEMPOTENCE absent sur
//      2026-11-26|mitarbeiter|passage|fgProblemRepository.melden#kontrolle »
//  Ce message envoie chercher un défaut dans le code. Il n'y en a pas.
//  Mesuré : le geste est identique sur les trois branches, le jour entier a
//  exactement les mêmes 984 identifiants partout (donc la position dans la
//  chaîne n'a pas pu bouger), MAIS **7 gestes diffèrent en contenu** face à
//  `l4c-m4` et **237** face au socle — et **quatre d'entre eux PRÉCÈDENT le
//  cas** dans l'ordre du relevé (lignes 190, 242, 243, 244 contre 342).
//  Le banc rejoue la chaîne du jour jusqu'au geste inclus : quatre gestes
//  différents, donc un autre état, donc pas d'IDEMPOTENCE.
//  Racine datée : mon `2026-11-26.kontrolle.json` vient du **train 81**
//  (`c925412a2`, ma base de fusion), le socle est au **train 86**, et
//  `l4c-m4` porte une **troisième** version. **Trois mondes pour un jour.**
//
//  LA RÈGLE, et la coordination l'a inscrite au §8 pour toute la maison :
//    **un banc dont les assertions sont des verdicts sur un monde DATÉ ne
//    peut pas être jugé sur une branche en retard sur ce monde. Son contrat
//    inclut la révision du Drehbuch contre lequel il a été écrit — et ce
//    contrat n'est écrit nulle part.**
//  C'est la leçon du 12.10 de la maison (« un instantané de banc commité
//  appartient au monde qui l'a bâti ») rendue EXÉCUTABLE.
//
//  CE QUE CETTE GARDE N'EST PAS, DIT D'ABORD :
//   · **elle ne rend aucun banc vert.** Elle ne masque rien, ne saute rien,
//     ne quarantaine rien. Un banc rouge reste rouge : elle rend son rouge
//     LISIBLE, et c'est tout ce qu'une garde de provenance peut faire.
//   · **elle n'est pas dans la suite de tout le monde.** Elle s'appelle
//     `.banc.mjs`, donc hors du motif par défaut, et seules MES deux
//     configurations la collectent. Le monde bougera au prochain train : il
//     serait indéfendable de rougir la suite des autres lots pour un fait
//     qui ne regarde que mes deux bancs.
//   · **elle ne se généralise pas d'elle-même.** La coordination a borné mon
//     mot à MES deux bancs ; la règle est inscrite au §8 et chaque
//     propriétaire l'applique chez lui. Ce fichier est un modèle, pas un
//     décret.
//
//  COMMENT LE MONDE D'UN BANC EST DÉTERMINÉ, et la part que je RÉIMPLÉMENTE
//  est nommée :
//   ① les JOURS : l'ensemble des `id.split("|")[0]` de son relevé, filtrés
//     sur `AAAA-MM-JJ`. **C'est la règle des bancs eux-mêmes**, lue dans leur
//     source (`const tag = cas.id.split("|")[0]`), pas une règle de moi.
//   ② le DREHBUCH : tous les `drehbuch/<jour>.*.json` de ces jours.
//   ③ la VEILLE : pour chaque jour, le dernier `SCHNAPPSCHUSS-BANC-*.json`
//     STRICTEMENT antérieur — **et ces quatre lignes sont une
//     RÉIMPLÉMENTATION** de `veilleDeLaCampagne` des bancs. Je le dis plutôt
//     que de laisser croire que j'appelle la leur : elles ne sont pas
//     exportées. Si leur règle change, cette garde doit changer avec elle.
//
//  L'EMPREINTE EST CELLE DU DISQUE (`git hash-object`), jamais `HEAD:<chemin>`
//  — c'est le piège qui avait mordu ma première garde posée ce matin : une
//  pose est produite par l'arbre de travail, pas par la tête.
//
//  USAGE  node outils/M4/monde-du-banc.mjs            (vérifie, EXIT 1 si bougé)
//         node outils/M4/monde-du-banc.mjs --poser    (déclare le monde courant)
// ============================================================
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const RACINE = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const LAUF4 = path.join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const ICI = path.join(LAUF4, "outils/M4");
export const POSE = path.join(ICI, "POSE-M4-MONDE-DES-BANCS.json");

const hash = (abs) => {
  try { return execFileSync("git", ["hash-object", abs], { encoding: "utf8", cwd: RACINE }).trim(); }
  catch { return null; }
};

/** Les deux bancs de M4, et D'OÙ VIENNENT LEURS JOURS — ce n'est pas la même
 *  source pour les deux, et le dire est le point :
 *   · `m4-rejeu-des-presumes` tire ses cas d'un relevé `*.jsonl` commité ;
 *   · `m4-avis-les-six` déclare ses six cas EN DUR dans sa source (`SIX`), et
 *     il n'y a PAS de `BEFUNDE-M4-AVIS-LES-SIX.jsonl` — vérifié, pas supposé.
 *  Pour le second, les jours sont donc lus TEXTUELLEMENT dans sa source
 *  (`id: "…"`). **C'est une lecture de texte, pas un `import`** : importer le
 *  banc tirerait `spieler.mjs`, qui tire du `.jsx`, que `node` seul ne charge
 *  pas. Et parce qu'une lecture textuelle peut MAIGRIR en silence quand on
 *  reformate la source, le nombre d'identifiants attendu est DÉCLARÉ ici et
 *  la garde rougit s'il change. Un instrument qui lit du texte doit compter
 *  ce qu'il a lu. */
export const BANCS = [
  { banc: "src/__tests__/lauf4/m4-rejeu-des-presumes.banc.mjs",
    releve: "BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl",
    commande: "npm run test:m4-rejeu-des-presumes" },
  { banc: "src/__tests__/lauf4/m4-avis-les-six.banc.mjs",
    idsDepuisSource: true, attenduIds: 6, attenduJours: 4,
    commande: "npm run test:m4-avis-les-six" },
];

const EST_JOUR = /^\d{4}-\d{2}-\d{2}$/;

/** ① les jours, par la règle des bancs : `id.split("|")[0]`. */
function joursDe(entree) {
  const jours = new Set();
  if (entree.idsDepuisSource) {
    const abs = path.join(RACINE, entree.banc);
    if (!fs.existsSync(abs)) return { err: `banc absent : ${entree.banc}` };
    const src = fs.readFileSync(abs, "utf8");
    const ids = [...src.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]);
    if (ids.length !== entree.attenduIds)
      return { err: `lecture textuelle : ${ids.length} identifiants lus, ${entree.attenduIds} déclarés dans ${path.basename(entree.banc)} — la source a été reformatée, corriger cette garde AVANT de s'en servir` };
    for (const id of ids) { const t = id.split("|")[0]; if (EST_JOUR.test(t)) jours.add(t); }
    if (entree.attenduJours && jours.size !== entree.attenduJours)
      return { err: `lecture textuelle : ${jours.size} jours, ${entree.attenduJours} déclarés` };
    return { jours: [...jours].sort() };
  }
  const abs = path.join(LAUF4, entree.releve);
  if (!fs.existsSync(abs)) return { err: `relevé absent : ${entree.releve}` };
  for (const l of fs.readFileSync(abs, "utf8").split("\n")) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    const t = String(o.id ?? "").split("|")[0];
    if (EST_JOUR.test(t)) jours.add(t);
  }
  return { jours: [...jours].sort() };
}

const instantanes = () => fs.readdirSync(LAUF4)
  .filter((f) => /^SCHNAPPSCHUSS-BANC-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();

/** ③ RÉIMPLÉMENTATION de `veilleDeLaCampagne` : le dernier STRICTEMENT antérieur. */
function veille(jour, snaps) {
  let v = null;
  for (const f of snaps) {
    const d = f.slice("SCHNAPPSCHUSS-BANC-".length, -".json".length);
    if (d < jour) v = f; else break;
  }
  return v;
}

/** Le monde d'un banc : la liste triée { chemin, blob } dont ses verdicts dépendent. */
export function mondeDe(entree) {
  const j = joursDe(entree);
  if (j.err) return { banc: entree.banc, commande: entree.commande, err: j.err };
  const jours = j.jours;
  const snaps = instantanes();
  const vus = new Set();
  const fichiers = [];
  const ajoute = (rel) => {
    if (vus.has(rel)) return;
    vus.add(rel);
    fichiers.push({ chemin: rel, blob: hash(path.join(LAUF4, rel)) });
  };
  if (entree.releve) ajoute(entree.releve);
  const dreh = fs.existsSync(path.join(LAUF4, "drehbuch")) ? fs.readdirSync(path.join(LAUF4, "drehbuch")) : [];
  for (const j of jours) {
    for (const f of dreh.filter((x) => x.startsWith(`${j}.`) && x.endsWith(".json")).sort())
      ajoute(path.join("drehbuch", f));
    const v = veille(j, snaps);
    if (v) ajoute(v);
  }
  fichiers.sort((a, b) => (a.chemin < b.chemin ? -1 : 1));
  return { banc: entree.banc, commande: entree.commande, jours, fichiers };
}

/** Compare la pose au monde du disque, et NOMME ce qui a bougé. */
export function verifie() {
  if (!fs.existsSync(POSE)) return { err: `pose absente : ${POSE}` };
  const pose = JSON.parse(fs.readFileSync(POSE, "utf8"));
  const raus = [];
  for (const e of BANCS) {
    const m = mondeDe(e);
    const p = (pose.bancs || []).find((x) => x.banc === e.banc);
    if (!p) { raus.push({ banc: e.banc, commande: e.commande, cause: "ABSENT DE LA POSE", bouges: [] }); continue; }
    if (m.err) { raus.push({ banc: e.banc, commande: e.commande, cause: m.err, bouges: [] }); continue; }
    const avant = new Map(p.fichiers.map((f) => [f.chemin, f.blob]));
    const apres = new Map(m.fichiers.map((f) => [f.chemin, f.blob]));
    const bouges = [];
    for (const [c, b] of avant) {
      if (!apres.has(c)) bouges.push({ chemin: c, etait: b, est: "ABSENT" });
      else if (apres.get(c) !== b) bouges.push({ chemin: c, etait: b, est: apres.get(c) });
    }
    for (const [c, b] of apres) if (!avant.has(c)) bouges.push({ chemin: c, etait: "ABSENT", est: b });
    if (bouges.length) raus.push({ banc: e.banc, commande: e.commande, cause: "LE MONDE A BOUGÉ", bouges });
  }
  return { bancs: BANCS.length, derives: raus };
}

export function poser() {
  const bancs = BANCS.map((e) => mondeDe(e));
  const bloc = { quoi: "le monde dont dépendent les verdicts des deux bancs de M4",
    pose: new Date().toISOString().slice(0, 10),
    comment: "jours = id.split('|')[0] du relevé (règle des bancs) ; drehbuch du jour ; veille = dernier instantané STRICTEMENT antérieur (réimplémentation, voir l'en-tête) ; empreintes = git hash-object DU DISQUE",
    bancs };
  fs.writeFileSync(POSE, `${JSON.stringify(bloc, null, 2)}\n`);
  return bloc;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.includes("--poser")) {
    const b = poser();
    console.log(`POSÉ   ${POSE}`);
    for (const x of b.bancs) {
      if (x.err) { console.log(`  ${x.err}`); continue; }
      console.log(`  ${path.basename(x.banc)}   ${x.jours.length} jours · ${x.fichiers.length} fichiers de monde`);
    }
    process.exit(0);
  }
  const r = verifie();
  if (r.err) { console.log(`ROUGE  ${r.err}`); process.exit(1); }
  if (!r.derives.length) {
    console.log(`VERT   le monde des ${r.bancs} bancs de M4 est celui contre lequel leurs relevés ont été écrits.`);
    process.exit(0);
  }
  for (const d of r.derives) {
    console.log(`ROUGE  ${d.cause} — ${path.basename(d.banc)}`);
    for (const b of d.bouges.slice(0, 12))
      console.log(`   ${b.chemin} n'est plus ${String(b.etait).slice(0, 12)} (${String(b.est).slice(0, 12)})`);
    if (d.bouges.length > 12) console.log(`   … et ${d.bouges.length - 12} autres`);
    console.log(`   CE QUE CELA VEUT DIRE : ses verdicts ont été mesurés dans un AUTRE monde.`);
    console.log(`   Un rouge de ce banc n'est donc pas forcément un défaut de l'app.`);
    console.log(`   APRÈS AVOIR DÉCIDÉ que le nouveau monde est le bon, et seulement après :`);
    console.log(`     node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/monde-du-banc.mjs --poser`);
    console.log(`   puis relancer  ${d.commande}`);
  }
  process.exit(1);
}
