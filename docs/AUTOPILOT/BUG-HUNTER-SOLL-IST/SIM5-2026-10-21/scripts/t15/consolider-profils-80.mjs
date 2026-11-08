// ============================================================
//  T15 (25.10) · CONSOLIDATION DES 80 CONTRÔLES DE PROFIL.
//
//  Lit le contrat (paket/02-SOLL-144-ETAPES.json, departments[].employee_checks)
//  pour la forme exacte attendue par paket/08-VERIFIER-RESULTATS.mjs (id,
//  employee, expected, status, ist, evidence), et superpose les verdicts
//  tenus à la main dans VERDICTS ci-dessous — un par cellule déjà mesurée,
//  soit par cette passe (T15, 25.10), soit par une ligne antérieure dont la
//  preuve datée tient encore. Les cellules non encore couvertes par
//  VERDICTS restent NOT_RUN, comme dans le gabarit (05-IST-NON-EXECUTE.json).
//
//  Rejouable : rajouter une entrée à VERDICTS puis relancer ce script
//  réécrit ist/profils-80.json en entier, jamais à la main.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";

const contrat = JSON.parse(readFileSync("paket/02-SOLL-144-ETAPES.json", "utf8"));

// role -> { M0x: { status, ist: {...}, evidence: [...] } }
import { VERDICTS } from "./verdicts-profils-80.mjs";

const checks = [];
const totaux = {};
for (const dep of contrat.departments) {
  for (const check of dep.employee_checks) {
    const v = VERDICTS[dep.role] && VERDICTS[dep.role][check.employee];
    if (!v) {
      checks.push({ ...check });
      totaux.NOT_RUN = (totaux.NOT_RUN || 0) + 1;
      continue;
    }
    const entry = {
      id: check.id, employee: check.employee, expected: check.expected,
      status: v.status,
      ist: v.status === "NOT_RUN" ? null : { employee: check.employee, role: dep.role, proof_level: "BROWSER_STAGING", ...v.ist },
      evidence: v.evidence || [],
    };
    checks.push(entry);
    totaux[v.status] = (totaux[v.status] || 0) + 1;
  }
}

const sortie = {
  schema: "sim5-department-checks-ist-v2",
  maj_le: new Date().toISOString(),
  consolide_par: "T15 (mesure du 25.10, branche t15-mesure-controles-80)",
  soll_ref: "DROITS-ATTENDUS.md § 4 ; paket/02-SOLL-144-ETAPES.json#departments[].employee_checks",
  arbitrage: "coordination du 25.10 (brief d2) : la preuve « porte » (menu conforme + écrans interdits rabattus) seule NE FERME PAS une cellule DEP-<role>-M0x — le contrat l'exige PAR SALARIÉ (objet de CE salarié retrouvé). Les 20 cellules jadis comptées PASS par S2/S5 sur la seule preuve porte (DEP-lohn, DEP-lnb, DEP-unterkunft) sont donc re-mesurées ici avec la dimension objet ; DEP-fahrgemeinschaft avait déjà cette dimension (S5B, 24-25.10), reprise telle quelle.",
  environment: "staging (https://josan-app-staging.josan-cockpit.workers.dev)",
  executed_by: "T15",
  total: checks.length,
  totaux_par_statut: totaux,
  department_checks: checks,
};

writeFileSync("ist/profils-80.json", JSON.stringify(sortie, null, 1) + "\n", "utf8");
console.log(`écrit : ist/profils-80.json (${checks.length} cellules, ${JSON.stringify(totaux)})`);
