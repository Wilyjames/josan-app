// ============================================================
//  V2 · ÉCRANS · ergebnis/schalter.js (fenêtre V2, R9.3, 18.12.2026) — la clé de l'écran « Ergebniskontrolle » :
//  concept:v2_ergebnis_1218, livrée AUS (absente, illisible, toute valeur ≠ « an » → l'hôte rend null, rien n'est chargé).
//  Fiche : docs/schalter/concept-v2-ergebnis-1218.md. Lecteur pur de la carte.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ERGEBNIS = "concept:v2_ergebnis_1218";
export const v2ErgebnisAn = () => { try { return schalterAn(V2_ERGEBNIS) === true; } catch { return false; } };
/** Le lien pour y mener (Steuerung, choix « Ergebniskontrolle ») : la vue de l'hôte et l'ancre de l'écran. */
export const ERGEBNIS_ANKER = "v2.ergebnis";
