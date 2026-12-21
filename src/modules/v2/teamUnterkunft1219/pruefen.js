// K-R40 (compte 3, 19.12.2026) · LA PORTE, en fichier direct (K-CORR-PREEX-B, 20.12.2026) : index.js la ré-exporte ;
//  l'écran (ansicht/teamEcran1219/modell.js) l'importe par ce chemin, pour que le barrel n'entre pas dans la hülle statique
//  d'App.jsx (banc perf/ma-weg-direkt). Contenu déplacé tel quel depuis index.js, rien ne change dans le calcul.
import { teamUnterkunftAn } from "./schalter.js";
import { teamZeitraum } from "./teamZeitraum.js";
import { naechteJePerson } from "./naechteJePerson.js";

export const NACHT_PREIS_ENTSCHIEDEN = 55;   // € par personne et par nuit, « simuliert » (D3)
export const NACHT_PREIS_AUFSCHLAG_R19 = 15;   // R19 : +15 € = nouvel accord nécessaire
export const NACHT_PREIS_ALARM_AB = NACHT_PREIS_ENTSCHIEDEN + NACHT_PREIS_AUFSCHLAG_R19;   // 70 € par nuit

/** { zeitraum, unterkunft } | null. `an` : lecteur de clé (banc) ; absent → la carte de l'app. */
export function teamUnterkunftPruefen(e = {}, { an } = {}) {
  if (!teamUnterkunftAn(an)) return null;
  const { nachtPreis, ...rest } = e || {};   // le prix affiché est 55 ; un prix venu de l'appelant ne sert qu'au seuil d'alerte
  return Object.freeze({
    zeitraum: teamZeitraum(rest),
    unterkunft: naechteJePerson({ ...rest, nachtPreis: NACHT_PREIS_ENTSCHIEDEN, alarmAb: NACHT_PREIS_ALARM_AB, preisBeobachtet: nachtPreis }),
  });
}
