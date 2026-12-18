// ============================================================
//  V2 · MODELL · schalter1219.js (C2-CITATIONS, lot 17b) — la clé concept:v2_verstehen_1219, livrée AUS.
//  Porte de ./verstehen.js (3.1, cause avérée / dépendance / coïncidence) et ./verbessern.js (1.2, choix argumenté).
//  Les moteurs sont PURS et ne lisent aucune clé ; aucun écran ni lecteur ne les appelle aujourd'hui. Un appelant futur passe
//  par v2VerstehenAn(). Clé AUS, absente ou autre chose que « an » → personne ne les appelle : app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-verstehen-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_VERSTEHEN = "concept:v2_verstehen_1219";
export const v2VerstehenAn = () => { try { return schalterAn(V2_VERSTEHEN) === true; } catch { return false; } };
