// ============================================================
//  V2 · BILDSCHIRME · schalter.js (C2-AUDIT-02-03) — la clé concept:v2_bildschirme_1219, livrée AUS.
//  Porte de ./bildschirme.js (concept 2.1 Abläufe par dossier et trois listes MZ, 2.4 Prognose gegen zwei Ist,
//  2.5 inventaires par identifiants). Le moteur est PUR et ne lit aucune clé ; aucun écran ne l'appelle aujourd'hui.
//  Clé AUS, absente ou autre chose que « an » → app identique à l'octet. Fiche : docs/schalter/concept-v2-bildschirme-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_BILDSCHIRME = "concept:v2_bildschirme_1219";
export const v2BildschirmeAn = () => { try { return schalterAn(V2_BILDSCHIRME) === true; } catch { return false; } };
