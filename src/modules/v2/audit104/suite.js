// ============================================================
//  V2 · AUDIT 10.4 · SUITE (compte 2, lot I112, 19.12.2026) — les remarques de la COORDINATION 1 (REPONSES 18.12 23:00)
//  et la relecture B-A1, posées SUR la version montée par le compte 1 (#104 + RACCORD), derrière LEUR clé :
//  concept:v2_audit_10_4_suite_1219, livrée AUS (fiche docs/schalter/concept-v2-audit-10-4-suite-1219.md).
//   R1 « Heute zuerst » ne garde que l'objectif du jour (E-1) et les trois en tête (E-2) : rôle, Vertretung et ligne §10.2
//      (phrase, liste commune, bouton) sont ceux de V2-MZ, montés juste en dessous ;
//   R2 une source non lue → « nicht gelesen », jamais un compte (concept 10.2 l. 768, 10.4 « Lecture incomplète ») ;
//   R3 verdicts demandés avec `heuteWoche: warumAn()`, comme V2MeinZwilling (Lot C·E) ;
//   B-A1 `mitFristTag` : l'échéance `frist` (minute) des actions V2 → `datum` = jour de Berlin, que erster.js lit.
//  AUS (absente, illisible, toute valeur ≠ « an ») : HeuteZuerst rend la version du compte 1 à l'octet. PUR.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { tagVon } from "../kern/index.js";

export const V2_AUDIT_104_SUITE = "concept:v2_audit_10_4_suite_1219";
export const v2Audit104SuiteAn = () => { try { return schalterAn("concept:v2_audit_10_4_suite_1219") === true; } catch { return false; } };

/** B-A1 : pose `datum` (jour de Berlin de `frist`) sur les actions qui n'en ont pas ; rien d'autre ne change. */
export function mitFristTag(mz) {
  if (!mz) return mz;
  const tag = (a) => (a && !a.datum && Number.isInteger(a.frist) ? { ...a, datum: tagVon(a.frist) } : a);
  return { ...mz, prioritaer: Array.isArray(mz.prioritaer) ? mz.prioritaer.map(tag) : mz.prioritaer, weitere: Array.isArray(mz.weitere) ? mz.weitere.map(tag) : mz.weitere };
}
