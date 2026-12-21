// K-R40 (compte 3, 19.12.2026) · LA PORTE. Clé concept:v2_team_unterkunft_1219 AUS (ou concept:v2_echte_daten_1217 AUS) →
//  null, rien n'est calculé. Aucun écran n'importe encore ce dossier : l'app est identique à l'octet (banc aus-octet).
//  Décision D3 (adoptée par COORD2 sur délégation du Chef, sous la clé existante du lot R40) : la nuit de logement coûte
//  55 € par personne et par nuit, affichée « simuliert ». Alerte à 55 + 15 = 70 € par nuit : la règle R19 dit que +15 €
//  demande un nouvel accord. Aucune autre valeur n'est inventée.
export { NACHT_PREIS_ENTSCHIEDEN, NACHT_PREIS_AUFSCHLAG_R19, NACHT_PREIS_ALARM_AB, teamUnterkunftPruefen } from "./pruefen.js";   // la porte vit dans pruefen.js (chemin direct de l'écran)
export { TEAM_UNTERKUNFT, teamUnterkunftAn } from "./schalter.js";
