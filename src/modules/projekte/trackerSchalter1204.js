// ============================================================
//  M10-C5 (04.12.2026, équipe C Offenbach) — clés AUS des corrections du Tracker / LV & Lose (défauts C4, DEFAUTS.md ;
//  décisions M10 DECISIONS-M10-1204.md pt 31–36). AUS (absente ou autre valeur que « an ») = hier à l'octet.
//   · projekte:nachtrag_teilbetrag_1204 (C4-D5) : accord PARTIEL d'un Nachtrag → betrag = Σ preis × Menge genehmigt.
//   · projekte:ln_menge_ab_null_1204 (C4-D6b)   : une quantité LN négative est refusée à la saisie (décimal ≥ 0).
//  Fiches : docs/schalter/projekte-nachtrag-teilbetrag-1204.md, projekte-ln-menge-ab-null-1204.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const TEILBETRAG_SCHALTER = "projekte:nachtrag_teilbetrag_1204";
export const MENGE_AB_NULL_SCHALTER = "projekte:ln_menge_ab_null_1204";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const teilbetragAn = () => an(TEILBETRAG_SCHALTER);
export const mengeAbNullAn = () => an(MENGE_AB_NULL_SCHALTER);
