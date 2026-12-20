// ============================================================
//  V2 · VERSPRECHEN · schalter.js (C2-AUDIT-00-01) — la clé concept:v2_versprechen_1219, livrée AUS.
//  Porte de ./versprechen.js (concept 1.1 cinq questions, 1.2 quatre états du service, 1.3 amélioré ou déplacé,
//  1.4 preuve des heures libérées). Le moteur est PUR et ne lit aucune clé ; aucun écran ni lecteur ne l'appelle aujourd'hui.
//  Un appelant futur passe par v2VersprechenAn(). Clé AUS, absente ou autre chose que « an » → app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-versprechen-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_VERSPRECHEN = "concept:v2_versprechen_1219";
export const v2VersprechenAn = () => { try { return schalterAn(V2_VERSPRECHEN) === true; } catch { return false; } };
