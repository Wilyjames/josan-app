// ============================================================
//  Z1 · V394 (13.12.2026) — Kraftstoff (écran « Verlauf » du legacy) : la Prognose de la semaine et la puce « Anomalie »
//  reposent sur les semaines DÉJÀ calculées (state:fuelwk). Clé zwilling:verlauf_ehrlich_1213 (lecteur de la carte,
//  schalterKarte) ; AUS : les objets d'hier, rendus tels quels. Fichier à part : logic.js est cité par ligne.
//  Seuil : 3 semaines calculées (même raisonnement que le matériel : une semaine est une observation, deux ne disent pas
//  laquelle est l'exception ; et pour l'« Anomalie », avec deux semaines l'une est « anormale » dès qu'elle fait 1,86 × l'autre).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { VERLAUF_EHRLICH_SCHALTER } from "../../lib/zwilling/verlaufEhrlichText.js";

export const KRAFTSTOFF_MINDEST_WOCHEN = 3;
const an = () => { try { return schalterAn(VERLAUF_EHRLICH_SCHALTER) === true; } catch { return false; } };

/** fuelPrognose(…) → le même objet ; sous la clé et sous le seuil (avec au moins une semaine), sans chiffre et avec `verlauf`. */
export function fuelPrognoseEhrlich(pg) {
  if (!pg || !an() || !pg.hatBasis || pg.basisWochen >= KRAFTSTOFF_MINDEST_WOCHEN) return pg;
  const n = pg.basisWochen;
  return { ...pg, prognoseEur: null, prognoseL: null,
    verlauf: { wochen: n, mindest: KRAFTSTOFF_MINDEST_WOCHEN,
      text: `Noch zu wenig Verlauf: ${n} berechnete ${n === 1 ? "Woche" : "Wochen"} – Prognose ab ${KRAFTSTOFF_MINDEST_WOCHEN}. Berechne unten weitere Wochen.` } };
}

/** La puce « Anomalie +x % » : vraie (hier) clé AUS ; sous la clé, seulement à partir de KRAFTSTOFF_MINDEST_WOCHEN semaines calculées. */
export function anomalieBasisReicht(n) { return !an() || (+n || 0) >= KRAFTSTOFF_MINDEST_WOCHEN; }
