// ============================================================
//  MT-08 · R33 (27.10.2026, mesure du Tagesbericht ; train 41) — « ⇄ TRANSFERIEREN »
//  SANS LE DROIT D'ÉCRITURE : grisé AVEC son motif, au lieu de disparaître.
//  Le bouton s'effaçait en silence : le lecteur ne savait ni qu'un transfert
//  existe, ni ce qui lui manque. Même façon de faire que la table des Einsätze.
//  Comportement NEUF, donc interrupteur AUS (PROTOCOLE §5)
//  `read_from["material:transfer_grau_mit_grund"] = "an"`.
//  AUS : l'écran d'aujourd'hui, le bouton reste caché sans le droit — c'est
//  aussi ce que mesure le banc p014 (Teamleiter en lecture seule, ordre du
//  propriétaire du 24.10).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { tt } from "../../i18n.js";

export const TRANSFER_GRAU_SCHALTER = "material:transfer_grau_mit_grund";

export function transferGrauAn() {
  try { return schalterAn(TRANSFER_GRAU_SCHALTER); } catch { return false; }
}

/** Le titre du bouton : le motif quand il est grisé, sinon la phrase d'aujourd'hui. */
export function ttTransfer(aus) {
  return tt(aus ? "Nur lesen — Transferieren braucht das Schreibrecht für Material." : "Auf eine andere Baustelle transferieren");
}
