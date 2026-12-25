// ============================================================
//  25.12.2026 (ordre du Chef : « changer les dates pour voir les changements dans chaque module ») — LA PÉRIODE CHOISIE EN HAUT, DANS CHAQUE ONGLET D'ARGENT.
//  La règle est celle de kraftstoff/kopfWoche1225.js (useWochenFilter, KopfWocheZeile) ; ici seulement la période : Tag, Woche, Monat, Quartal, Jahr.
//  Le départ (Controlling : l'année en cours ; Finanzen : le mois ou la semaine en cours) ne filtre rien. Une AUTRE période : la liste la montre, la ligne le dit, un bouton rend le reste.
//  Une Kosten-Position appartient à la période où elle COMPTE (positionenDerPeriode, la même que l'inventaire) : un loyer mensuel est dans chaque mois. Sans date : toujours visible.
// ============================================================
import { expandRecurring, kostenHorizont, periodenKey, periodenTitel, positionenDerPeriode } from "./logic.js";
import { dayDate, isoDay } from "../../lib/dates.js";

const ALLE = Object.freeze({ tag: "Alle Tage", woche: "Alle Wochen", monat: "Alle Monate", quartal: "Alle Quartale", jahr: "Alle Jahre" });

/** Une position compte-t-elle dans la période ? PUR. */
export const kostenInZeit = (kp, periode, anker) => positionenDerPeriode(expandRecurring([kp], { bis: kostenHorizont(periode, anker) }), periode, anker).length > 0;

/** La période choisie → l'objet que lit useWochenFilter. `grund` : la période de départ, qui ne filtre rien quand elle est la période en cours. PUR. */
export function kopfZeitVon(periode, anker, { grund = "jahr", jetzt = new Date(), gehoert = null, titel = "" } = {}) {
  const key = periodenKey(anker, periode); if (!key) return null;
  return { periode, key: `${periode}:${key}`, titel: titel || periodenTitel(key, periode), alle: ALLE[periode] || "Alle Zeiträume",
    andere: !(periode === grund && key === periodenKey(jetzt, periode)), gehoert: gehoert || ((kp) => kostenInZeit(kp, periode, anker)) };
}

/** Finanzen (Woche | Monat, eigene Wahl) → le même objet ; `gehoert` vient de l'écran. PUR. */
export function kopfFinanzen({ mode, selM, montag, titel, gehoert, jetzt = new Date() }) {
  const anker = mode === "monat" ? (selM ? selM + "-15" : "") : montag; if (!anker) return null;
  return kopfZeitVon(mode, anker, { grund: mode, jetzt, gehoert, titel });
}

/** La semaine à ouvrir pour une période : `heute` (la semaine en cours) si elle en fait partie, sinon la dernière semaine de la période. -1 : aucune semaine chargée. PUR. */
export function wocheInZeit(weeks, { periode, anker } = {}, heute = -1) {
  const soll = periodenKey(anker, periode), liste = weeks || [];
  const passt = (w) => !!w && !!w.monday && [0, 1, 2, 3, 4, 5, 6].some((d) => periodenKey(isoDay(dayDate(w.monday, d)), periode) === soll);
  if (passt(liste[heute])) return heute;
  for (let i = liste.length - 1; i >= 0; i--) if (passt(liste[i])) return i;
  return -1;
}
