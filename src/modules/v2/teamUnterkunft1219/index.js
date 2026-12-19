// K-R40 (compte 3, 19.12.2026) · LA PORTE. Clé concept:v2_team_unterkunft_1219 AUS (ou concept:v2_echte_daten_1217 AUS) →
//  null, rien n'est calculé. Aucun écran n'importe encore ce dossier : l'app est identique à l'octet (banc aus-octet).
//  Le prix de la nuit est une décision du Chef : tant qu'elle n'est pas prise, NACHT_PREIS_ENTSCHIEDEN = null et l'écran dit
//  « nicht gemessen » (proposition chiffrée : docs/plan-1217/compte3/DECISIONS-A-PRENDRE.md, portée par COORD3).
import { teamUnterkunftAn } from "./schalter.js";
import { teamZeitraum } from "./teamZeitraum.js";
import { naechteJePerson } from "./naechteJePerson.js";

export const NACHT_PREIS_ENTSCHIEDEN = null;
export { TEAM_UNTERKUNFT, teamUnterkunftAn } from "./schalter.js";

/** { zeitraum, unterkunft } | null. `an` : lecteur de clé (banc) ; absent → la carte de l'app. */
export function teamUnterkunftPruefen(e = {}, { an } = {}) {
  if (!teamUnterkunftAn(an)) return null;
  const { nachtPreis, ...rest } = e || {};   // aucun prix venu de l'appelant : seule la décision du Chef compte
  return Object.freeze({
    zeitraum: teamZeitraum(rest),
    unterkunft: naechteJePerson({ ...rest, nachtPreis: NACHT_PREIS_ENTSCHIEDEN }),
  });
}
