// K-R40 (compte 3, 19.12.2026) · LA PORTE. Clé concept:v2_team_unterkunft_1219 AUS (ou concept:v2_echte_daten_1217 AUS) →
//  null, rien n'est calculé. Aucun écran n'importe encore ce dossier : l'app est identique à l'octet (banc aus-octet).
//  Décision D3 (adoptée par COORD2 sur délégation du Chef, sous la clé existante du lot R40) : la nuit de logement coûte
//  55 € par personne et par nuit, affichée « simuliert ». Alerte à 55 + 15 = 70 € par nuit : la règle R19 dit que +15 €
//  demande un nouvel accord. Aucune autre valeur n'est inventée.
import { teamUnterkunftAn } from "./schalter.js";
import { teamZeitraum } from "./teamZeitraum.js";
import { naechteJePerson } from "./naechteJePerson.js";

export const NACHT_PREIS_ENTSCHIEDEN = 55;   // € par personne et par nuit, « simuliert » (D3)
export const NACHT_PREIS_AUFSCHLAG_R19 = 15;   // R19 : +15 € = nouvel accord nécessaire
export const NACHT_PREIS_ALARM_AB = NACHT_PREIS_ENTSCHIEDEN + NACHT_PREIS_AUFSCHLAG_R19;   // 70 € par nuit
export { TEAM_UNTERKUNFT, teamUnterkunftAn } from "./schalter.js";

/** { zeitraum, unterkunft } | null. `an` : lecteur de clé (banc) ; absent → la carte de l'app. */
export function teamUnterkunftPruefen(e = {}, { an } = {}) {
  if (!teamUnterkunftAn(an)) return null;
  const { nachtPreis, ...rest } = e || {};   // le prix affiché est 55 ; un prix venu de l'appelant ne sert qu'au seuil d'alerte
  return Object.freeze({
    zeitraum: teamZeitraum(rest),
    unterkunft: naechteJePerson({ ...rest, nachtPreis: NACHT_PREIS_ENTSCHIEDEN, alarmAb: NACHT_PREIS_ALARM_AB, preisBeobachtet: nachtPreis }),
  });
}
