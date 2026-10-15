// ============================================================
//  M4 · LA FORME DE L'ÉVEIL — un vert né de la cécité d'un instrument.
//
//  LA QUESTION, POSÉE PAR COORD LE 15.10 ET QUI VAUT POUR TOUTE LA CAMPAGNE :
//      « UN PASS NÉ DE "RIEN N'A ÉTÉ MESURÉ" QUI DEVIENT FAIL QUAND LA CHOSE
//        EST ENFIN MESURÉE N'EST PAS UNE RÉGRESSION : C'EST L'INSTRUMENT QUI
//        S'ÉVEILLE. »
//  Partout où un contrôle passe de `NICHT_SPIELBAR` à PASS entre deux relevés,
//  le FAIL d'un contrôle VOISIN sur la même ligne peut être un éveil et non un
//  défaut. Si la forme existe, elle est mécaniquement détectable.
//
//  ET CET OUTIL PAIE D'ABORD MA PROPRE RÈGLE DU 15.10, parce que COORD l'a
//  exigé et qu'elle avait raison de l'exiger :
//      AVANT DE CONCLURE D'UN ZÉRO, PROUVER QUE LE LECTEUR VOIT QUELQUE CHOSE.
//  Il compte donc d'abord ce qu'il VOIT — cellules lues, `NICHT_SPIELBAR` vus
//  dans CHACUN des deux relevés, gestes retrouvés — et il SORT À 1 si l'un de
//  ces comptes est nul. Un zéro rendu par un lecteur aveugle ressemble trait
//  pour trait à un zéro du monde.
//
//  LES DEUX RELEVÉS, ET POURQUOI CEUX-LÀ.
//    · RELEVÉ 1 — la colonne `banc` du registre (`src/diagnose/gate-sweep.json`),
//      FIGÉE : chaque cellule porte son `banc.stand`, son `banc.beweis.statut`
//      et le GESTE qui l'a produite. Mesuré : la même colonne au `HEAD` et à la
//      tête `f4cb8e523` que K12 a lue est IDENTIQUE sur les 7 392 cellules,
//      zéro transition — donc comparer deux versions du registre ne montrerait
//      rien, et ce n'est pas là qu'il faut regarder.
//    · RELEVÉ 2 — la preuve VIVANTE, les `BEWEIS-BANC-<jour>.jsonl` d'aujourd'hui.
//      K12 en a lu 21 fichiers / 6 773 lignes ; il y en a 28 / 6 783. Le relevé
//      a donc bougé, et c'est entre ces deux-là que l'éveil peut se voir.
//  L'appariement se fait PAR L'IDENTIFIANT DU GESTE, jamais par le numéro de
//  ligne : les lignes se déplacent quand un fichier de preuve est refait.
//
//  Lecture seule. Aucun réseau, aucune base, aucun état.
// ============================================================
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../../../../scripts/v10/lauf4/geste-schema.mjs";

const LAUF4 = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const REGISTRE = join(RACINE, "src/diagnose/gate-sweep.json");

// ---- RELEVÉ 1 : le registre, figé. ----
const g = JSON.parse(readFileSync(REGISTRE, "utf8"));
const avant = new Map();
for (const t of g.tore || []) {
  for (const [nom, k] of Object.entries(t.kontrollen || {})) {
    const b = k.banc || {};
    const w = b.beweis || {};
    if (!w.geste) continue;
    avant.set(`${w.geste}\u0000${nom}`, {
      porte: t.porte, kontrolle: nom, geste: w.geste,
      stand: b.stand || null,
      // Le registre dit « BLOCKED » dans sa colonne et garde le verdict du banc
      // dans `beweis.statut` : c'est CE verdict-là qu'il faut comparer.
      verdict: w.statut || (b.stand === "PASS" ? "PASS" : b.stand === "FAIL" ? "FAIL" : null),
    });
  }
}

// ---- RELEVÉ 2 : la preuve vivante, appariée PAR IDENTIFIANT DE GESTE. ----
const apres = new Map();         // geste\0kontrolle -> verdict
const parGeste = new Map();      // geste -> [{kontrolle, verdict}]
let lignes = 0;
const fichiers = readdirSync(LAUF4).filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f));
for (const f of fichiers) {
  for (const l of readFileSync(join(LAUF4, f), "utf8").split("\n")) {
    if (!l.trim()) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    lignes++;
    const liste = [];
    for (const k of o.kontrollen || []) {
      apres.set(`${o.id}\u0000${k.kontrolle}`, k.verdict || null);
      liste.push({ kontrolle: k.kontrolle, verdict: k.verdict || null, motif: k.motif || null });
    }
    parGeste.set(o.id, liste);
  }
}

// ---- CE QUE LE LECTEUR VOIT. La règle se paie ici, avant toute conclusion. ----
const vu = {
  cellulesDuRegistreAvecGeste: avant.size,
  fichiersDePreuve: fichiers.length,
  lignesDePreuve: lignes,
  gestesRetrouves: [...avant.values()].filter((c) => parGeste.has(c.geste)).length,
  nichtSpielbarVusAuRegistre: [...avant.values()].filter((c) => c.verdict === "NICHT_SPIELBAR").length,
  nichtSpielbarVusDansLaPreuve: [...apres.values()].filter((v) => v === "NICHT_SPIELBAR").length,
};

// ---- LA FORME DE L'ÉVEIL. ----
const eveils = [];       // NICHT_SPIELBAR -> PASS
const autres = new Map();// toute autre transition, comptée
for (const c of avant.values()) {
  if (!parGeste.has(c.geste)) continue;
  const b = apres.get(`${c.geste}\u0000${c.kontrolle}`);
  if (b == null || b === c.verdict) continue;
  autres.set(`${c.verdict} -> ${b}`, (autres.get(`${c.verdict} -> ${b}`) || 0) + 1);
  if (c.verdict !== "NICHT_SPIELBAR" || b !== "PASS") continue;
  // L'ÉVEIL SEUL NE SUFFIT PAS : la forme que COORD nomme exige un FAIL sur un
  // contrôle VOISIN de la même ligne. C'est ce voisin qui serait faussement
  // accusé, et c'est lui que je cherche.
  const voisins = (parGeste.get(c.geste) || [])
    .filter((x) => x.kontrolle !== c.kontrolle && x.verdict === "FAIL")
    .map((x) => ({ kontrolle: x.kontrolle, motif: (x.motif || "").slice(0, 120) }));
  eveils.push({ porte: c.porte, geste: c.geste, kontrolleEveillee: c.kontrolle,
    standAuRegistre: c.stand, voisinsFAIL: voisins });
}

const faits = {
  _quoi: "LA FORME DE L ÉVEIL : un contrôle qui passe de NICHT_SPIELBAR à PASS entre deux relevés, et le FAIL d un voisin sur la même ligne. Posée par COORD, mesurée le 15.10.2026 par M4.",
  _releves: {
    relevé1: "src/diagnose/gate-sweep.json — colonne `banc`, figée (identique au HEAD et à f4cb8e523 que K12 a lue : 7 392 cellules, zéro transition)",
    relevé2: `les ${fichiers.length} BEWEIS-BANC-<jour>.jsonl d aujourd hui (${lignes} lignes) — K12 en avait lu 21 / 6 773`,
    appariement: "PAR L IDENTIFIANT DU GESTE, jamais par le numéro de ligne",
  },
  ceQueLeLecteurVoit: vu,
  transitionsToutesFormes: Object.fromEntries([...autres.entries()].sort((a, b) => b[1] - a[1])),
  eveils: eveils.length,
  eveilsAvecVoisinFAIL: eveils.filter((e) => e.voisinsFAIL.length).length,
  detail: eveils.filter((e) => e.voisinsFAIL.length).slice(0, 40),
};

// ---- LA RÉFUTATION : un lecteur aveugle ne rend pas un zéro, il sort à 1. ----
const ecarts = [];
if (!vu.cellulesDuRegistreAvecGeste) ecarts.push("le registre ne rend aucune cellule portant un geste : le relevé 1 est vide");
if (!vu.lignesDePreuve) ecarts.push("aucune ligne de preuve lue : le relevé 2 est vide");
if (!vu.gestesRetrouves) ecarts.push("aucun geste du registre retrouvé dans la preuve : l appariement ne marche pas");
if (!vu.nichtSpielbarVusAuRegistre) ecarts.push("mon lecteur ne voit AUCUN NICHT_SPIELBAR au registre : il ne peut donc pas en voir bouger un");
if (!vu.nichtSpielbarVusDansLaPreuve) ecarts.push("mon lecteur ne voit AUCUN NICHT_SPIELBAR dans la preuve : même conclusion");
faits.ecarts = ecarts;
faits.verdict = ecarts.length ? "LECTEUR NON PROUVÉ — AUCUNE CONCLUSION" : "LECTEUR PROUVÉ — le compte des éveils vaut";
console.log(JSON.stringify(faits, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
