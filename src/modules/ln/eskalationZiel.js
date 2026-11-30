// ============================================================
//  M3 · nuit 30.11.2026 — lot L8 (C49, cohérence cloche ↔ panneau) — LA CIBLE
//  DE LA CLOCHE « LN abgelehnt » SUIT LE MENU DE CELUI QUI LA REÇOIT.
//
//  MESURÉ (prod, 120 jours, agrégat par profil / typ / vue) : les cloches
//  `ln_abgelehnt_eskalation` vont à `dispo:einsatzleiter` et
//  `dispo:projektmanager` (managementRepository.js#lnAblehnungEskalieren) avec
//  `ziel: { view: "ln" }`. Or « ln » n'est au menu d'aucun des deux
//  (DISPO_ALLOW, et la matrice de prod : ansicht.ln = Administrator, GF, LN,
//  QM, Teamleiter). Le clic était replié par `sicheresZiel` sur le premier écran
//  autorisé de ZIEL_FALLBACK (la Monatsübersicht) : un écran sans rapport.
//
//  LA RÈGLE (même recette que statistik/befundGlockeZiel.js, n°183) : le menu
//  est LU (`ansichtenVon`), jamais changé ; aucun droit ne bouge.
//   · qui a « ln » au menu y va, comme avant ;
//   · l'Einsatzleitung va à « Meine Aufgaben » (`todos`) : c'est là que vit
//     l'entrée de Koordination que la même escalade lui ouvre
//     (besitzerRolle einsatzleiter, `ln-abgelehnt:<key>`) ;
//   · le Projektmanager va à « Projekte », où se décide un Nachtrag (la raison
//     pour laquelle il reçoit la cloche) ; sans ce menu, à « Meine Aufgaben ».
// ============================================================
import { ansichtenVon } from "../../lib/roles.js";

export const LN_ESKALATION_SICHT = "ln";

const ERSATZ = Object.freeze({ einsatzleiter: ["todos"], projektmanager: ["projekte", "todos"] });

/** La cible de la cloche d'escalade pour le profil `rolle` qui la reçoit. */
export function lnEskalationZiel(rolle) {
  let menue;
  try { menue = ansichtenVon(String(rolle || "")) || []; } catch { menue = []; }
  if (menue.includes(LN_ESKALATION_SICHT)) return { view: LN_ESKALATION_SICHT };
  const v = (ERSATZ[rolle] || ["todos"]).find((x) => menue.includes(x));
  return { view: v || "todos" };
}
