// ============================================================
//  V2 · ÉCRANS · tafel/schalter.js (compte 2, fenêtre C2-ECRAN-TAFEL, lot 24, 19.12.2026) — la clé de l'écran du tableau
//  de bord 6.4 et des deux axes 6.2 : concept:v2_ecran_tafel_1219, livrée AUS, Empfehlung: an.
//  L'écran ne s'affiche que si CETTE clé ET celle des moteurs (concept:v2_chiffres_1219, modell/chiffresSchalter.js) sont « an ».
//  Toute autre valeur (absente, illisible, « AN », « true »…) → rien n'est chargé : app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-ecran-tafel-1219.md. Lecteur pur de la carte.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2ChiffresAn } from "../../modell/chiffresSchalter.js";

export const V2_ECRAN_TAFEL = "concept:v2_ecran_tafel_1219";
export const tafelAn = () => { try { return schalterAn(V2_ECRAN_TAFEL) === true && v2ChiffresAn() === true; } catch { return false; } };

// C2 I148l (constat VSK 2) : fix:v2_tafel_quellen_frische_1219, livrée AUS — les puces « Quellen » disent l'âge de leur source
// (anschluss/quellenZeit.js FELD_JE_QUELLE, seuils des valeurs 6.2) au lieu de « aktuell » dès que le verdict dit « gelesen ».
// AUS (absente, illisible, toute valeur ≠ « an ») : tafelBild ne reçoit pas l'option → écran identique à l'octet.
// Fiche : docs/schalter/fix-v2-tafel-quellen-frische-1219.md.
export const V2_TAFEL_QUELLEN_FRISCHE = "fix:v2_tafel_quellen_frische_1219";
export const tafelQuellenFrischeAn = () => { try { return schalterAn(V2_TAFEL_QUELLEN_FRISCHE) === true; } catch { return false; } };
