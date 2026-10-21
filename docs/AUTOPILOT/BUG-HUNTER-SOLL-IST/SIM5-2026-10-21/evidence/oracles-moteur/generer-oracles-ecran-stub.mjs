// ============================================================
//  SIM5 · S4 — GÉNÈRE ist/oracles-ecran.json, DEUX COLONNES (CONSIGNES §0) :
//  pas un écart (aucun n'est mesuré à l'écran), mais le BLANC nommé pour
//  chacun des 56 identifiants, avec sa cause exacte et qui le ferme.
//
//  Ce n'est PAS la relecture à l'écran : ankommen chargeur, les 5 MA et les
//  Baustellen A/B/C n'existent toujours pas (WELT-SIM5.json). Ce fichier
//  rend donc explicite, un par un, ce qui reste blanc plutôt que de laisser
//  oracles-ecran.json absent — « une case vide est un résultat ».
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RUN = path.resolve(ICI, "..", "..");

const soll = JSON.parse(readFileSync(path.join(RUN, "SOLL-RECALCUL.json"), "utf8"));
const moteur = JSON.parse(readFileSync(path.join(RUN, "ist", "oracles-moteur.json"), "utf8"));
const moteurById = new Map(moteur.resultats.map((r) => [r.id, r]));

const PROPRIETAIRE = {
  "PSA-STOCK-DELIVERED": "S1",
  "MATERIAL-STOCK-ISSUED": "S4", "MATERIAL-STOCK-PARTIAL": "S4", "MATERIAL-STOCK-RETURNED": "S4",
};
const S2 = ["SHIFT-GROSS-M01", "SHIFT-GROSS-M02", "SHIFT-GROSS-M03", "SHIFT-GROSS-M04", "SHIFT-GROSS-M05",
  "UP-M03", "BUERO-M05", "PAID-MINUTES", "GROSS-ALL", "MONTH-GROSS-M01", "MONTH-GROSS-M02", "MONTH-GROSS-M03",
  "MONTH-GROSS-M04", "MONTH-GROSS-M05", "FINAL-MONTH-GROSS-M05", "FINAL-GROSS-ALL", "FINAL-PAID-MINUTES",
  "ADVANCE-REMAINDER", "ADVANCE-AFTER-STORNO", "AZK-CLOSING", "RATE-AFTER", "NIGHT-NET"];
for (const id of S2) PROPRIETAIRE[id] = "S2";
const S3 = ["OTHER-COSTS", "WAGES-A", "COST-A", "REVENUE-A", "RESULT-A", "WAGES-B", "COST-B", "REVENUE-B",
  "RESULT-B", "WAGES-C", "COST-C", "REVENUE-C", "RESULT-C", "PROJECT-COST", "PROJECT-REVENUE", "PROJECT-RESULT",
  "COMPANY-COST", "COMPANY-RESULT", "C-EXTRA-REVENUE", "C-EXTRA-COST", "C-FINAL-COST", "C-FINAL-REVENUE",
  "C-FINAL-RESULT", "COMPANY-FINAL-COST", "COMPANY-FINAL-REVENUE", "COMPANY-FINAL-RESULT", "C-PROFIT-DELTA",
  "FUEL-PROPOSAL", "FUEL-BALANCE", "PSA-COST"];
for (const id of S3) PROPRIETAIRE[id] = "S3";

const COMPTE_PROPRIETAIRE = {
  S1: "verwaltung / chefin / teamleiter (S1)",
  S2: "p-rolle-lohn (S2)",
  S3: "statistiker / projektmanager / kraftstoff (S3)",
  S4: "p-rolle-material (S4, moi)",
};

const lignes = soll.lignes.map((l) => {
  const prop = PROPRIETAIRE[l.id];
  if (!prop) throw new Error(`oracle sans propriétaire attribué : ${l.id}`);
  const m = moteurById.get(l.id);
  return {
    id: l.id,
    checkpoint: l.checkpoint,
    unite: l.unite,
    soll_recalcule: l.soll_recalcule,
    niveau: "BLOCKED_ENV",
    actual: null,
    pourquoi_null: "le monde de jeu n'existe pas encore (WELT-SIM5.json : AUCUN OBJET DE JEU CREE) — ni les 5 MA ni les Baustellen A/B/C. Rien à lire à l'écran.",
    deja_concordant_au_moteur: m ? { moteur: m.moteur, ok: m.ok } : null,
    ligne_propriétaire_de_l_ecran: prop,
    compte_qui_le_lira: COMPTE_PROPRIETAIRE[prop],
    blanc: prop === "S4" ? "BLANC-S4-01" : `BLANC-S4-01 (volet « lignes propriétaires » — voir CARTE-ECRANS-S4.md, hors de mes comptes)`,
  };
});

const sortie = {
  schema: "sim5-s4-oracles-ecran-v1",
  genere_le: new Date().toISOString(),
  statut_global: "BLOCKED_ENV pour les 56 — le monde n'existe pas encore.",
  methode: "Stub des deux colonnes (écarts, blancs) exigées par CONSIGNES-SIM5.md §0 : aucun écart n'est mesurable à l'écran tant que le monde n'existe pas, donc les 56 lignes sont des BLANCS nommés, pas des silences. Rempli dès que WELT-SIM5.json porte les objets et que chaque ligne propriétaire a relu ses oracles (voir CARTE-ECRANS-S4.md).",
  build_servi: {
    staging: process.env.SIM5_BUILD_SERVI || null,
    lu_le: process.env.SIM5_BUILD_LU_LE || null,
  },
  repartition: { "S1": 1, "S2": 22, "S3": 30, "S4": 3, total: 56 },
  ecarts: [],
  blancs_resume: "Voir RUN/BLANCS.jsonl#BLANC-S4-01 pour la cause complète et la condition de fermeture.",
  oracles: lignes,
};

mkdirSync(path.join(RUN, "ist"), { recursive: true });
writeFileSync(path.join(RUN, "ist", "oracles-ecran.json"), JSON.stringify(sortie, null, 2));
console.log(`écrit : ${lignes.length} oracles, tous BLOCKED_ENV (répartition S1=1 S2=22 S3=30 S4=3).`);
