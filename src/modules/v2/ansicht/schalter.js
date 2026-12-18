// ============================================================
//  V2 · ÉCRANS (plan 1217, fenêtre V2) — les clés des écrans de la V2, une par écran, toutes livrées AUS.
//  Lecteur pur de la carte (lib/schalterKarte.js, aucun import de plus). Sans carte, carte illisible, toute autre
//  valeur que « an » : éteinte → l'écran hôte rend exactement ce qu'il rendait (aucun nœud, aucun calcul).
//  Fiches : docs/schalter/concept-v2-ecran-<écran>-1217.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_ECRAN_LAGE = "concept:v2_ecran_lage_1217";
export const V2_ECRAN_WOCHENPLAN = "concept:v2_ecran_wochenplan_1217";
export const V2_ECRAN_DOSSIER = "concept:v2_ecran_dossier_1217";
export const V2_ECRAN_VERGLEICH = "concept:v2_ecran_vergleich_1217";
export const V2_ECRAN_KRISE = "concept:v2_ecran_krise_1217";
export const V2_ECRAN_SELBST = "concept:v2_ecran_selbst_1217";
export const V2_ECRAN_STADT = "concept:v2_ecran_stadt_1217";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const v2LageAn = () => an(V2_ECRAN_LAGE);
export const v2WochenplanAn = () => an(V2_ECRAN_WOCHENPLAN);
/** Le dossier 17.2 s'ouvre depuis la Lage et le Wochenplan : il faut SA clé en plus de celle de l'hôte. */
export const v2DossierAn = () => an(V2_ECRAN_DOSSIER);
export const v2VergleichAn = () => an(V2_ECRAN_VERGLEICH);
export const v2KriseAn = () => an(V2_ECRAN_KRISE);
export const v2SelbstAn = () => an(V2_ECRAN_SELBST);
export const v2StadtAn = () => an(V2_ECRAN_STADT);
