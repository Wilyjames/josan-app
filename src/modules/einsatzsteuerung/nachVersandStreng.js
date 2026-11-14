// ============================================================
//  12.11.2026 · M2 — L'INTERRUPTEUR SERVEUR
//  `read_from["schicht:nach_versand_streng"]` (20261111430000,
//  schicht_nach_versand_streng_an), lu comme le serveur : la valeur exacte
//  "an" ; absente, toute autre valeur ou carte illisible : AUS (la prod).
//
//  À "an", le serveur refuse (42501) qu'un MA confirme une Schicht qui n'est
//  « ok » que par l'exception du jour passé (son juge rejoué sans elle,
//  p_heute = 1900-01-01) : une Schicht AJOUTÉE APRÈS L'ENVOI reste non
//  confirmable une fois son jour passé. Le client juge alors pareil :
//    · planSenden.js `zelleBestaetigbar` (et donc `weltFuerMa` → nurLesenIds,
//      que « Wochenplan bestätigen » écarte déjà, offeneVon) ;
//    · la barre de réponse par Schicht du Plan MA (maDesign2/plan/Plan.jsx)
//      et la porte de la commande (bestaetigung/befehle.js) lisent
//      `nachVersandNurLesen` — à "an" seulement.
//  À AUS, rien ne change. Retour : retirer la valeur (le cache se relit
//  toutes les 5 minutes, sans redéploiement).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const NACH_VERSAND_STRENG_SCHALTER = "schicht:nach_versand_streng";

/** Le texte du refus, celui du serveur (schicht_antwort_richter). */
export const NACH_VERSAND_TEXT = "Schicht nach dem Versand hinzugefügt — Bestätigung nicht möglich";

export function nachVersandStrengAn() {
  try { return schalterAn(NACH_VERSAND_STRENG_SCHALTER) === true; } catch { return false; }
}

/** La case `e` (id d'Einsatz) est-elle en lecture seule pour son homme, dans
 *  la semaine telle que `weltFuerMa` la lui rend ? À "an" seulement. */
export function nachVersandNurLesen(week, e, streng = nachVersandStrengAn()) {
  return !!streng && !!e && !!week && Array.isArray(week.nurLesenIds) && week.nurLesenIds.includes(e.id);
}
