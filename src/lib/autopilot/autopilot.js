// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — LE LECTEUR COMMUN DE L'AUTOPILOTE (client).
//  Ordre de la propriétaire : « tout laufe automatiquement, von allein, sauf la paie ».
//  Clé maîtresse : zwilling:autopilot_1214 (posée par AUTO). Clés de domaine : autopilot:<domaine>_1214.
//  autopilotAn(domaine) = maîtresse « an » ET domaine « an ». Toute autre valeur, carte absente, lecteur en panne → faux.
//  Le jumeau serveur est public.autopilot_an(text) / public.autopilot_tx(text) (migration 20261214120000).
//  La paie n'a PAS de domaine : elle reste humaine, aucune clé ne l'allume.
// ============================================================
import { schalterAn } from "../schalterKarte.js";   // le lecteur pur de la carte (posé par backendFlag.js dans l'app ; carte vide = tout AUS)

export const AUTOPILOT_SCHALTER = "zwilling:autopilot_1214";
export const AUTOPILOT_DOMAENEN = Object.freeze(["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"]);
export const autopilotDomaeneSchalter = (domaene) => `autopilot:${domaene}_1214`;

let leser = (k) => schalterAn(k);
/** Bancs seulement : remplace le lecteur de la carte (null = le vrai). */
export function autopilotLeserSetzen(f) { leser = typeof f === "function" ? f : (k) => schalterAn(k); }

function an(k) { try { return leser(k) === true; } catch { return false; } }

/** La clé maîtresse seule (le Netz et les Abläufe, l'autonomie du Zwilling, le Cockpit). */
export function autopilotMeisterAn() { return an(AUTOPILOT_SCHALTER); }

/** Maîtresse AN et domaine AN. Domaine inconnu (ou « lohn », « paie ») → faux, toujours. */
export function autopilotAn(domaene) {
  if (!AUTOPILOT_DOMAENEN.includes(domaene)) return false;
  if (domaene === "netz") return autopilotMeisterAn();   // le Netz suit la maîtresse seule (AUTO)
  return autopilotMeisterAn() && an(autopilotDomaeneSchalter(domaene));
}
