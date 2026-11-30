// ============================================================
//  M9 (01.12) · LOT g — LA CLÉ CLIENT `ui:fuenf_maengel_1201` (AUS).
//  Une seule clé pour les cinq défauts connus (décision de la propriétaire, 30.11) :
//   · Projektierung : le PDF Material/Personal par la porte de sortie (lib/dateiAusgabe.js), plus de window.open ;
//   · WirtschaftCockpit / Hinweis : au bureau (souris), le clic sur la puce déplie de nouveau la ligne ;
//   · KwWahl : une option vide efface la KW ; changer d'année sans KW ne pose pas la KW 1.
//  Lue par le lecteur pur de la carte (lib/schalterKarte.js, posé par data/backendFlag.js) ;
//  seule la valeur « an » allume. AUS = comportement d'hier à l'octet. Clé purement client : hors ETAT-CIBLE.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const FUENF_MAENGEL_SCHALTER = "ui:fuenf_maengel_1201";

/** Vrai seulement si la carte dit « an ». Ne lève jamais (schalterAn rend false sans lecteur). */
export function fuenfMaengelAn() { return schalterAn(FUENF_MAENGEL_SCHALTER); }
