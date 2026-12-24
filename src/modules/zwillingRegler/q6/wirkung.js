// ============================================================
//  Z1 · Q6 ligne 209 (13.12.2026) — LES EFFETS CROISÉS MESURÉS (concept M4.7, page Regler). Clé zwilling:q6_konzept_1213.
//  Hier, « wirkt auf » d'une Stellschraube était une liste écrite à la main (GLIED_PARAMETER.wirkt). Ici, il est MESURÉ
//  sur le Verlauf hebdomadaire des maillons (anteileAusHistorie) : un maillon en aval est touché quand sa série suit celle
//  du maillon réglé (corrélation de Pearson ≥ 0,5 sur les mêmes semaines ; 24.12.2026, ordre du Chef : plus de minimum de 4, le lien se dit dès deux semaines, avec leur nombre ; sur une seule, une corrélation n'existe pas). Pas assez de semaines, ou une
//  série plate : on ne mesure pas — la liste écrite reste, marquée « angenommen », jamais présentée comme une mesure.
//  Pur. Aucun nom.
// ============================================================
export const MIN_WOCHEN = 2; import { wirkungDatumAn, wirkungDatiert } from "./wirkungDatum.js"; import { q6KorrelationAn, wirkungQ6v2 } from "./q6Korrelation.js";   // K-Q6 1219 (fix:v2_q6_korrelation_1219, AUS)
export const SCHWELLE = 0.5;

const R2 = (x) => Math.round(x * 100) / 100;

/** Pearson sur deux séries de même longueur ; null si l'une est plate. */
export function korrelation(a, b) {
  const n = Math.min(a.length, b.length);
  if (n < 2) return null;
  const x = a.slice(-n), y = b.slice(-n);
  const mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  if (sxx < 1e-12 || syy < 1e-12) return null;
  return sxy / Math.sqrt(sxx * syy);
}

const reihe = (anteile, nr) => (Array.isArray(anteile && anteile[nr]) ? anteile[nr].map(Number).filter(Number.isFinite).slice(-12) : []);

/**
 * Pour une Stellschraube { wirkt: [nr…] } posée sur le maillon `nr` : les maillons qu'elle touche.
 * → { gemessen: true, wirkt: [{ nr, r }] }   (le maillon réglé lui-même en tête, puis l'aval mesuré, du plus lié au moins lié)
 *   { gemessen: false, wirkt: [{ nr }], grund: "zu_wenig_verlauf" | "flach" }   (la liste écrite, à dire « angenommen »)
 */
export function wirkungGemessen(anteile, nr, hebel = {}) {
  if (q6KorrelationAn()) return wirkungQ6v2(anteile, nr, hebel, { korrelation, MIN_WOCHEN, SCHWELLE }); if (wirkungDatumAn()) return wirkungDatiert(anteile, nr, hebel, { korrelation, MIN_WOCHEN, SCHWELLE }); const geschrieben = (Array.isArray(hebel.wirkt) ? hebel.wirkt : [nr]).map((n) => ({ nr: n }));
  const q = reihe(anteile, nr);
  if (q.length < MIN_WOCHEN) return { gemessen: false, wirkt: geschrieben, grund: "zu_wenig_verlauf" };
  if (korrelation(q, q) == null) return { gemessen: false, wirkt: geschrieben, grund: "flach" };
  const aval = [];
  for (const k of Object.keys(anteile || {}).map(Number).filter((k) => k > nr).sort((a, b) => a - b)) {
    const z = reihe(anteile, k);
    const n = Math.min(q.length, z.length);
    if (n < MIN_WOCHEN) continue;
    const r = korrelation(q.slice(-n), z.slice(-n));
    if (r != null && r >= SCHWELLE) aval.push({ nr: k, r: R2(r) });
  }
  aval.sort((a, b) => b.r - a.r || a.nr - b.nr);
  return { gemessen: true, wirkt: [{ nr }, ...aval] };
}
