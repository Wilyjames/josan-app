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
/** A8 (audit DOSSIER 7 · 15-01/15-13/16-07, 19.12) : concept:v2_ergebnis_echt_1219, livrée AUS. AN (avec données réelles) : les
 *  dossiers stockés, leurs mesures et la chaîne hebdomadaire alimentent l'écran. AUS : l'écran d'avant, à l'octet. */
export const V2_ERGEBNIS_ECHT = "concept:v2_ergebnis_echt_1219";
export const v2ErgebnisEchtAn = () => { try { return schalterAn(V2_ERGEBNIS_ECHT) === true; } catch { return false; } };
/** Concept 15.2 (C2-KONZEPT-RESTE, 22.12) : concept:v2_nachtabfahrt_echt_1222, livrée AUS. AN (avec concept:v2_ergebnis_echt_1219) : la
 *  leçon des départs de nuit lit les vrais trajets et leur Verlauf. AUS : « Transportdaten nicht gelesen », comme avant, rien n'est lu. */
export const V2_NACHTABFAHRT_ECHT = "concept:v2_nachtabfahrt_echt_1222";
export const v2NachtabfahrtEchtAn = () => { try { return schalterAn(V2_NACHTABFAHRT_ECHT) === true; } catch { return false; } };
/** §13.8, constat ABNAHME 22.12 : fix:v2_ergebnis_klartext_1222, livrée AUS. AN : la méthode est dite en allemand simple, sans nom de fichier. */
export const V2_ERGEBNIS_KLARTEXT = "fix:v2_ergebnis_klartext_1222";
export const klartextAn = () => { try { return schalterAn(V2_ERGEBNIS_KLARTEXT) === true; } catch { return false; } };
