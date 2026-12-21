// ============================================================
//  M8 · nuit 21.11.2026 — n°183 · LA CIBLE DE LA CLOCHE DU BEFUND SUIT LE MENU DE SON PORTEUR.
//  Décision du propriétaire (QCM 04:52Z, question 7 → A) : changer la CIBLE, pas le droit.
//
//  Les cloches du porteur d'un Befund visaient toutes `view: "defizit"`, au menu de
//  master / chefin / statistiker seulement ; le formulaire propose neuf porteurs et
//  « verwaltung » par défaut. Leur clic était replié sur l'accueil du profil.
//
//  Désormais : le porteur qui a « defizit » au menu y va comme avant (Baustelle comprise) ;
//  tout autre porteur va à « Meine Aufgaben » (`todos`, au menu de chaque profil), l'écran
//  où vit la tâche liée au Befund. Le menu est LU (`ansichtenVon`), jamais changé.
//  Sans clé : seul le champ `ziel` de la cloche change. Fichier à part : befunde.js garde ses lignes.
// ============================================================
import { ansichtenVon } from "../../lib/roles.js";

export const BEFUND_SICHT = "defizit";
export const BEFUND_ERSATZ_SICHT = "todos";

/** La cible de la cloche d'un Befund pour le profil `rolle` qui la reçoit. */
export function befundGlockeZiel(rolle, baustelle) {
  let kann = false;
  try { kann = ansichtenVon(String(rolle || "")).includes(BEFUND_SICHT); } catch { kann = false; }
  return kann ? { view: BEFUND_SICHT, baustelle } : { view: BEFUND_ERSATZ_SICHT };
}
