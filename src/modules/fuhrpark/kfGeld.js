// ============================================================
//  P023-D1 (décision adoptée 11.11.2026) / S-FLOTTE-03c — les montants Kraftstoff
//  de « Fahrten je Fahrzeug » suivent la règle du Postfach (postfachGeld.js) :
//  un profil sans la vue des montants (Einsatzleitung…) lit « ••• ».
//  Derrière l'interrupteur `read_from["kraftstoff:geld_einsatzleitung_maske"]`,
//  Standard AUS (absent = éteint = écran inchangé) ; le même que la part serveur
//  (migration 20261111422100) et la part App.jsx (Wochenplan). A bascule.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { postfachBetraegeSichtbar } from "../dateien/postfachGeld.js";

export const KF_GELD_SCHALTER = "kraftstoff:geld_einsatzleitung_maske";

/** true = masquer les € Kraftstoff pour ce profil (interrupteur AN et profil sans vue des montants). */
export function kfGeldMaske(drole) {
  let an;
  try { an = schalterAn(KF_GELD_SCHALTER); } catch { an = false; }
  return !!an && !postfachBetraegeSichtbar(drole);
}
