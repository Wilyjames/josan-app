// ============================================================
//  M10-C5 (04.12.2026, équipe C Offenbach) — clés AUS des corrections du Tracker / LV & Lose (défauts C4, DEFAUTS.md ;
//  décisions M10 DECISIONS-M10-1204.md pt 31–36). AUS (absente ou autre valeur que « an ») = hier à l'octet.
//   · projekte:nachtrag_teilbetrag_1204 (C4-D5) : accord PARTIEL d'un Nachtrag → betrag = Σ preis × Menge genehmigt.
//   · projekte:ln_menge_ab_null_1204 (C4-D6b)   : une quantité LN négative est refusée à la saisie (décimal ≥ 0).
//   · projekte:rechnung_mehrere_ln_1204 (pt 33)   : une même facture peut couvrir plusieurs LN sans « ⚠ Doppelt » (seul un même
//     LN-Nr. deux fois est un doublon) — Tracker T51 (tracker.js) et Nachtrag-Modell (nachtragModell.js).
//   · projekte:budget_bestellt_referenz_1204 (pt 34) : sous le Nachtrag-Modell, un budget commandé SAISI (los.budgetNetto) devient la
//     référence du Los (budget, reste, alarmes) à la place du LV netto ; NT genehmigt en plus, comme sur le LV.
//   · projekte:lv_summe_tracker_1204 (C4-D2b) : sous Tracker AN, l'en-tête « Alle Lose » de LV & Lose lit le stand du Tracker
//     (payé / budget / reste du Cockpit) au lieu de lvLose (qui ne compte qu'à la facture confirmée).
//   · projekte:ln_zeile_korrigieren_1204 (C4-D6a) : une ligne LN enregistrée se corrige (Mengen, LN-Nr., Datum, Rechnungs-Nr.)
//     et se retire, par la porte aendern (donc au Verlauf du projet) — couche données seule ; le geste à l'écran est à M11.
//  Fiches : docs/schalter/projekte-ln-zeile-korrigieren-1204.md, projekte-lv-summe-tracker-1204.md, projekte-nachtrag-teilbetrag-1204.md, projekte-ln-menge-ab-null-1204.md,
//  projekte-rechnung-mehrere-ln-1204.md, projekte-budget-bestellt-referenz-1204.md.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const TEILBETRAG_SCHALTER = "projekte:nachtrag_teilbetrag_1204";
export const MENGE_AB_NULL_SCHALTER = "projekte:ln_menge_ab_null_1204";
export const RECHNUNG_MEHRERE_LN_SCHALTER = "projekte:rechnung_mehrere_ln_1204";
export const BUDGET_BESTELLT_SCHALTER = "projekte:budget_bestellt_referenz_1204";
export const LV_SUMME_TRACKER_SCHALTER = "projekte:lv_summe_tracker_1204";
export const LN_ZEILE_KORRIGIEREN_SCHALTER = "projekte:ln_zeile_korrigieren_1204";

const an = (k) => { try { return schalterAn(k) === true; } catch { return false; } };
export const teilbetragAn = () => an(TEILBETRAG_SCHALTER);
export const mengeAbNullAn = () => an(MENGE_AB_NULL_SCHALTER);
export const rechnungMehrereLnAn = () => an(RECHNUNG_MEHRERE_LN_SCHALTER);
export const budgetBestelltAn = () => an(BUDGET_BESTELLT_SCHALTER);
export const lvSummeTrackerAn = () => an(LV_SUMME_TRACKER_SCHALTER);
export const lnZeileKorrigierenAn = () => an(LN_ZEILE_KORRIGIEREN_SCHALTER);
/** C4-D2b : les trois montants de l'en-tête « Alle Lose » ; null = ceux d'hier (clé AUS, Tracker AUS, pas de stand, erreur). */
export function lvSummeKopf(tStand, { an: schalter = lvSummeTrackerAn() } = {}) {
  const c = schalter && tStand && !tStand.fehler && tStand.cockpit;
  return c ? { nach: c.bezahltNetto, soll: c.budget, rest: c.restNetto } : null;
}
