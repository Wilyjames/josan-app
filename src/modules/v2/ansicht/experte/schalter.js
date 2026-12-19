// V2 · K-EXPERTE (compte 3, 19.12.2026) — la clé `concept:v2_experte_1219`, livrée AUS. AN (et seulement avec
// concept:v2_echte_daten_1217 AN) : sous le verdict ouvert du Wochenplan réel, un volet repliable « Wie gerechnet » (concept §10.7
// l. 822, « Mode expert »). Lecteur pur de la carte. Fiche : docs/schalter/concept-v2-experte-1219.md.
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";   // règle : aucun écran concept:v2_* AN sans echte_daten AN

export const V2_EXPERTE = "concept:v2_experte_1219";
export const v2ExperteAn = () => { try { return schalterAn(V2_EXPERTE) === true && v2EchteDatenAn(); } catch { return false; } };
