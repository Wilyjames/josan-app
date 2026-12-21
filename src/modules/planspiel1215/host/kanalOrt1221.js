// ============================================================
//  PLANSPIEL · L8 P-V2-KANAL-ORT (compte 3, 21.12.2026, ordre n°138) — l'historique des échanges (concept §4.1) DANS le lieu
//  « Kommunikation » du Planspiel (ort.kanal). Clé planspiel:v2_kanal_ort_1221, livrée AUS (lecteur pur de la carte : exactement « an »).
//  AUS : rien n'est chargé, l'intérieur de « Kommunikation » ne reçoit aucun pied → Planspiel identique à l'octet.
//  AN : sous l'intérieur d'hier, la section « Tausch und Erinnerungen » (host/KanalOrt1221.jsx, chargée à la demande) MONTE l'écran
//  existant v2/ansicht/tausch/TauschVerlauf.jsx (quatre états d'un échange, lu par tauschVerlaufEcht.js) et dit l'état de la règle du
//  serveur concept:v2_erinnerung_sofort_1218 (une réponse retire tout de suite les relances). Branché par host/pied1221/kanalOrt.js.
//  PUR : aucune horloge, aucune lecture de données, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const KANAL_ORT_SCHALTER = "planspiel:v2_kanal_ort_1221";
export function kanalOrtAn(an = schalterAn) {
  try { return an(KANAL_ORT_SCHALTER) === true; } catch { return false; }
}
/** Le lieu « Kommunikation » de la ville. */
export const KANAL_ORT = "ort.kanal";
/** La règle du serveur (aucun écran : un déclencheur) dont la section dit l'état. */
export const ERINNERUNG_SOFORT = "concept:v2_erinnerung_sofort_1218";
export function erinnerungSofortZustand(an = schalterAn) {
  try { return an(ERINNERUNG_SOFORT) === true ? "an" : "aus"; } catch { return "aus"; }
}
