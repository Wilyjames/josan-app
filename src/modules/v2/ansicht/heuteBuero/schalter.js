// ============================================================
//  V2 · HEUTE BÜRO (K-HEUTE-BUERO, décision D9, 19.12.2026) — la clé du « Heute » proactif côté bureau.
//  concept:v2_heute_buero_1219, livrée AUS. Elle ne fait RIEN sans concept:v2_echte_daten_1217 AN (aucun concept:v2_* AN
//  sans la lecture réelle). Fiche : docs/schalter/concept-v2-heute-buero-1219.md. Lecteur pur de la carte.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";

export const V2_HEUTE_BUERO = "concept:v2_heute_buero_1219";
/** AN seulement si la clé est « an » ET concept:v2_echte_daten_1217 est « an » ; tout le reste (absente, « aus », vide) = AUS. */
export const heuteBueroAn = () => { try { return schalterAn(V2_HEUTE_BUERO) === true && v2EchteDatenAn() === true; } catch { return false; } };
