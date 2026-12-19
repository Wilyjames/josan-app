// ============================================================
//  V2 · ÉCRANS · choix/schalter.js (C2-ECRAN-CHOIX, lot 26, 19.12.2026) — clé concept:v2_ecran_choix_1219, livrée AUS
//  (fiche docs/schalter/concept-v2-ecran-choix-1219.md, Empfehlung: an). Sans carte, carte illisible ou valeur ≠ « an » :
//  rien n'est rendu, rien n'est calculé, l'hôte V2Vergleich reste identique à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ECRAN_CHOIX = "concept:v2_ecran_choix_1219";
export const v2ChoixAn = () => { try { return schalterAn(V2_ECRAN_CHOIX) === true; } catch { return false; } };
