// ============================================================
//  Z1 · C-reste (13.12.2026) — L'ÉCART EN FEU, AVEC SA TENDANCE ET SA PRÉVISION (concept ch. 2, tableau : « Écart : Soll
//  moins Ist, avec sa tendance et sa prévision. Affiché en feu vert, orange, rouge » ; clé zwilling:concept_reste_1213).
//
//  · feu d'un maillon : sa part mesurée (heures du maillon / heures beauftragées) contre son Soll (part) :
//      vert ≥ Soll · orange jusqu'à 5 points sous le Soll · rouge au-delà ; non mesuré : pas de feu (« nicht gemessen ») ;
//  · tendance : la part de la Lücke cette semaine contre la semaine d'avant (mêmes mesures, semaine par semaine) ;
//  · prévision : la semaine suivante si la tendance se poursuit (prolongation linéaire, bornée à [0, 100 %]),
//    toujours marquée « geschätzt ». Moins de deux semaines mesurées : ni tendance ni prévision.
//  Pur : ni React, ni réseau.
// ============================================================
import { ketteSumme, wocheMessen } from "../stundenKette.js";

export const ORANGE_PUNKTE = 0.05;

export function feu(anteil, soll) {
  if (anteil == null || soll == null || !Number.isFinite(anteil) || !Number.isFinite(soll)) return null;
  if (anteil >= soll - 1e-9) return "gruen";
  if (anteil >= soll - ORANGE_PUNKTE) return "orange";
  return "rot";
}

/** Le feu de chaque maillon : { [nr]: { anteil, soll, feu } }. `soll` : { [nr]: { wert } } (sollJeGlieder). */
export function ketteAmpel(kette, soll = {}) {
  const out = {};
  if (!kette || !Array.isArray(kette.glieder)) return out;
  const basis = kette.glieder[0] && kette.glieder[0].wirksam;
  for (const g of kette.glieder) {
    if (g.nr === 1 || !g.gemessen || !basis) { out[g.nr] = { anteil: null, soll: soll[g.nr] ? soll[g.nr].wert : null, feu: null }; continue; }
    const anteil = Math.round((g.wirksam / basis) * 10000) / 10000;
    const s = soll[g.nr] ? soll[g.nr].wert : null;
    out[g.nr] = { anteil, soll: s, feu: feu(anteil, s) };
  }
  return out;
}

/** La part de la Lücke (0..1) d'une semaine mesurée, ou null. */
function lueckenAnteil(week, opt) {
  const m = wocheMessen(week, opt);
  const k = ketteSumme(m.jeProjekt);
  const basis = k.glieder[0] && k.glieder[0].wirksam;
  return basis ? Math.round((k.luecke / basis) * 10000) / 10000 : null;
}

/**
 * @param weeks  les semaines lues (la plus ancienne d'abord, au moins deux)
 * @returns { werte: [part par semaine], tendenz: "steigt"|"faellt"|"gleich"|null, prognose: part|null, geschaetzt: true }
 */
export function lueckenTrend(weeks = [], opt = {}) {
  const werte = (Array.isArray(weeks) ? weeks : []).slice()
    .sort((a, b) => String(a && a.monday).localeCompare(String(b && b.monday)))
    .map((w) => lueckenAnteil(w, opt)).filter((x) => x != null);
  if (werte.length < 2) return { werte, tendenz: null, prognose: null, geschaetzt: true };
  const a = werte[werte.length - 2], b = werte[werte.length - 1];
  const d = b - a;
  const tendenz = Math.abs(d) < 0.005 ? "gleich" : d > 0 ? "steigt" : "faellt";
  const prognose = Math.min(1, Math.max(0, Math.round((b + d) * 10000) / 10000));
  return { werte, tendenz, prognose, geschaetzt: true };
}
