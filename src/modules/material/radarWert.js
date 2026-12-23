// ============================================================
//  K3-MATERIAL · Audit Business 30.10, Bereich 11 — logique PURE du
//  Rückgabe-Radar de « Bestand & Radar » (11-M1) et de la paresse du
//  Verlauf (11-K3). Hors de App.jsx, qui garde son nombre de lignes.
// ============================================================

/** 11-M1 — « DRAUSSEN: € » = la VALEUR dehors, pas un prix unitaire.
 *  L'ancien calcul (App.jsx `radarW`) ajoutait `a.preis` UNE fois par article
 *  ayant une ligne en retard : 40 Baken à 12 € sur deux Baustellen faisaient
 *  « 12 € ». Ici : chaque ligne du radar (article × Baustelle) compte
 *  `menge − inPruefung` fois le prix de son article. Ce qui est déjà en
 *  Prüfung (photo envoyée, attend la Freigabe) n'est plus à réclamer — la même
 *  règle que le Wächter (`MaterialWaechter.jsx`) et la QR-Verfolgung.
 *  Arrondi au centime comme `inventarKennzahlen().wert`. */
export function radarWertDraussen(radar = [], inventar = []) {
  const preis = new Map((inventar || []).map((a) => [String(a && a.id), +(a && (a.preis || a.preisStandard)) || 0]));
  const summe = (radar || []).reduce((s, r) => {
    const offen = Math.max(0, (+(r && r.menge) || 0) - (+(r && r.inPruefung) || 0));
    return s + offen * (preis.get(String(r && r.artikelId)) || 0);
  }, 0);
  return Math.round(summe * 100) / 100;
}

/** 11-K3 — le Verlauf documentaire ne se calcule que si quelqu'un le lit :
 *  l'onglet « Verlauf », ou `lagerInventar` quand il n'a PAS de `bewegungen`
 *  (son repli `mengeDraussen(verlauf)`). Avec des `bewegungen`, `lagerInventar`
 *  lit `artikelStand` et ignore le Verlauf. */
export function verlaufNoetig(seg, bewegungen) {
  return seg === "verlauf" || !Array.isArray(bewegungen);
}

/** 11-K3 — les options « rien à lire » : `plan: []` (déjà calculé, vide),
 *  aucun mouvement, aucun audit. `materialDokumentVerlauf(weeks, VERLAUF_AUS)`
 *  ne parcourt ni les semaines ni les mouvements et rend `[]`. Le memo d'App.jsx
 *  garde ainsi la forme que lit la garde K4-PERF-MATERIAL ③. */
export const VERLAUF_AUS = Object.freeze({ plan: Object.freeze([]) });
