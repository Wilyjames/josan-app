// ============================================================
//  M8.material · nuit 21.11.2026 (n°181, OUI de M3 POUR CODER — yh6f, DECISIONS-36 B).
//  « BESTÄTIGUNG ZURÜCKNEHMEN » RETIRE LA CONFIRMATION, LE REFUS RESTE.
//
//  Constat (planung/CIRCUITS, M6 file n°181) : `bestaetigungRepository.zuruecknehmen(tag, name,
//  grund)` supprimait l'entrée de semaine ENTIÈRE de state:conf2 — le refus que le Mitarbeiter
//  avait donné (statut, motif, heure, empreinte) partait avec la confirmation reprise, la case
//  redevenait « offen » et la cloche « bitte bestätigen » repartait aussi pour la Schicht refusée.
//
//  Sous la clé NEUVE `bestaetigung:zuruecknehmen_refus_bleibt_1121` ("an" seul allume) :
//  l'entrée garde ses Schichten « abgelehnt » telles quelles ; toutes les autres réponses sont
//  retirées. Sans refus, l'entrée part entière (comme aujourd'hui). Clé éteinte (ou illisible) :
//  `null`, l'appelant supprime l'entrée comme hier — octet pour octet.
//  Fiche : docs/schalter/bestaetigung-zuruecknehmen-refus-bleibt-1121.md.
//  Banc : src/__tests__/m8-nuit-1121/zuruecknehmen-refus-bleibt.test.js.
//  Fichier à part : repository.js est cité par numéro de ligne.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ZURUECKNEHMEN_REFUS_BLEIBT_SCHALTER = "bestaetigung:zuruecknehmen_refus_bleibt_1121";

export function zuruecknehmenRefusBleibtAn() {
  try { return schalterAn(ZURUECKNEHMEN_REFUS_BLEIBT_SCHALTER) === true; } catch { return false; }
}

/** L'entrée de semaine qui RESTE après la reprise : ses seuls refus. `null` = l'entrée part
 *  entière (clé éteinte, entrée illisible, ou aucun refus). */
export function nurAblehnungenBehalten(eintrag) {
  if (!zuruecknehmenRefusBleibtAn()) return null;
  const s = eintrag && typeof eintrag === "object" && eintrag.schichten && typeof eintrag.schichten === "object" ? eintrag.schichten : null;
  if (!s) return null;
  const refus = Object.fromEntries(Object.entries(s).filter(([, e]) => e && typeof e === "object" && e.st === "abgelehnt"));
  return Object.keys(refus).length ? { ...eintrag, schichten: refus } : null;
}
