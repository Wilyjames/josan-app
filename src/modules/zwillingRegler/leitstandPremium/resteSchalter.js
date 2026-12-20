// ============================================================
//  AUTO-KOMM pour DOK (14.12.2026) — audit Konzept A, n° 15, 23, 46 : la tendance de l'écart, le temps mort et
//  « Wer holt die Stunden zurück » ne vivaient que dans la chaîne d'heures (StundenKette → KettePremium → PremiumReste),
//  que zwilling:leitstand_voll_1213 remplace par le Leitstand dans la Lage. Clé `zwilling:leitstand_reste_1214` : AUS
//  (absente, ≠ « an », carte illisible) = le Leitstand premium d'aujourd'hui, au caractère près. AN (et
//  zwilling:concept_reste_1213 AN) : les deux composants d'hier, PremiumSeite et PremiumDrill, sont montés dans le Leitstand
//  premium, sans composant neuf. Fiche : docs/schalter/zwilling-leitstand-reste-1214.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { conceptResteAn } from "../conceptReste/schalter.js";

export const LEITSTAND_RESTE_SCHALTER = "zwilling:leitstand_reste_1214";
export const leitstandResteAn = () => { try { return schalterAn(LEITSTAND_RESTE_SCHALTER) === true && conceptResteAn(); } catch { return false; } };
