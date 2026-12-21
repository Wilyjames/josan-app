// ============================================================
//  V2 · VERGLEICH NICHT GELESEN · schalter.js (I164c, compte 2, 19.12.2026) — règle C1 : clé concept:v2_echte_daten_1217
//  AN → le Vergleich réel ne dit jamais « Alle Schichten bereit. », « 0 Std. » ni « 0 von 0 » quand aucune Schicht n'est
//  lue. Clé fix:v2_vergleich_nicht_gelesen_1219, livrée AUS (absente, illisible, toute valeur ≠ « an ») : rien ne change,
//  à l'octet. Les deux clés sont nécessaires. Fiche : docs/schalter/fix-v2-vergleich-nicht-gelesen-1219.md.
//  Lecteur pur de la carte (lib/schalterKarte.js) ; lu par le calcul du Vergleich réel (patch besoins/I164c), jamais par un
//  moteur ; la relecture pure est dans ./texte.js.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../anschluss/schalter.js";

export const V2_VERGLEICH_NG = "fix:v2_vergleich_nicht_gelesen_1219";
export const vergleichNgSchalterAn = () => { try { return schalterAn(V2_VERGLEICH_NG) === true; } catch { return false; } };
/** Les deux clés AN. */
export const vergleichNgAn = () => vergleichNgSchalterAn() && v2EchteDatenAn();
