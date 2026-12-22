// ============================================================
//  V2 · ÉCRANS · szenarienEcht/schalter.js (compte 3, lot K-SZENARIEN-ECHT, 19.12.2026) — clé concept:v2_szenarien_echt_1219,
//  livrée AUS (fiche docs/schalter/concept-v2-szenarien-echt-1219.md). Sans carte, carte illisible, valeur ≠ « an », ou
//  concept:v2_echte_daten_1217 ≠ « an » :
//  V2Szenarien suit son chemin d'hier, à l'octet ; rien n'est lu ni calculé ici.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";   // règle : aucun écran concept:v2_* AN sans concept:v2_echte_daten_1217 AN (REFUS ① de A3)

export const V2_SZENARIEN_ECHT = "concept:v2_szenarien_echt_1219";
export const v2SzenarienEchtAn = () => { try { return schalterAn(V2_SZENARIEN_ECHT) === true && v2EchteDatenAn(); } catch { return false; } };
//  C2-KONZEPT (22.12.2026) — clé fix:szenarien_ausfall_fenster_1222, livrée AUS (fiche docs/schalter/fix-szenarien-ausfall-fenster-1222.md).
//  AN : « Jemand fällt aus » ne donne au moteur que les affectations des engagements LUS dans la fenêtre (ceux qui ont un besoin).
export const SZENARIEN_AUSFALL_FENSTER = "fix:szenarien_ausfall_fenster_1222";
export const ausfallFensterAn = () => { try { return schalterAn(SZENARIEN_AUSFALL_FENSTER) === true; } catch { return false; } };
//  C2-KONZEPT (22.12.2026, recette 60, D12) — clé fix:szenarien_ausfall_fahrt_1222, livrée AUS (fiche docs/schalter/fix-szenarien-ausfall-fahrt-1222.md).
//  AN : « Jemand fällt aus » dit aussi le véhicule affecté à la personne ce jour-là et le reste de l'équipe (fahrt1222.js).
export const SZENARIEN_AUSFALL_FAHRT = "fix:szenarien_ausfall_fahrt_1222";
export const ausfallFahrtAn = () => { try { return schalterAn(SZENARIEN_AUSFALL_FAHRT) === true; } catch { return false; } };
