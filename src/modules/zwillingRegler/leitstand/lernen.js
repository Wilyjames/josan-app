// ============================================================
//  Z1 · lot F2B (13.12.2026) — LA CINQUIÈME BOUCLE ET LES EFFETS CROISÉS (clé zwilling:leitstand_voll_1213 ; concept
//  ch. 12 « Une cinquième boucle, lente, apprend : chaque mois le Zwilling compare ses prévisions à ce qui s'est passé,
//  corrige ses seuils et propose un nouveau Soll général » ; ch. 15 Regler « leurs effets croisés sur les autres maillons »).
//  Pur. Rien ne s'applique seul : la boucle PROPOSE (niveau 2 de l'autonomie), la Leitung décide dans le Regler.
//
//  ① lernenMonat : les prévisions écrites avant chaque semaine (zwilling_prognose_woche, maillons 1-3) contre l'Ist de la
//    semaine close (zwilling_kette_woche) sur les 4 dernières semaines comparables ; par maillon : biais (signe : la
//    prévision était trop haute < 0), erreur moyenne absolue (en part), le FACTEUR de correction de la prévision
//    (1 + biais, borné 0,5-1,5, seulement avec 2 semaines au moins) et un nouveau Soll général proposé (la part des heures
//    commandées arrivées au bilan — maillon 7, sinon 6, sinon 5 — médiane des 4 dernières semaines closes, ≤ 1).
//  ② querwirkung : les effets croisés MESURÉS. Une heure gagnée au maillon g passe au maillon j (j > g) au taux de
//    transmission observé (médiane, sur l'historique, de part(j) / part(g)) ; un maillon jamais mesuré ne reçoit rien
//    (« nicht gemessen », jamais un taux inventé).
// ============================================================
const num = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));
const R3 = (x) => Math.round(x * 1000) / 1000; import { wirkungDatumAn, querwirkungDatiert } from "../q6/wirkungDatum.js";
const median = (l) => { const s = [...l].sort((a, b) => a - b); if (!s.length) return null; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));

export const LERNEN_WOCHEN = 4;
export const FAKTOR_MIN = 0.5;
export const FAKTOR_MAX = 1.5;

function jeWoche(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !isoOk(z.montag)) continue;
    const w = m.get(z.montag) || {};
    w[Number(z.glied)] = num(z.stunden);
    m.set(z.montag, w);
  }
  return m;
}

/**
 * @param d { prognose:[{montag,glied,stunden}], ist:[{montag,glied,stunden}], montag_heute }
 * @returns { gelesen, wochen:[montag…], glieder:[{nr, wochen, bias, fehler, faktor}], sollVorschlag, genug }
 */
export function lernenMonat(d) {
  if (!d || !Array.isArray(d.prognose) || !Array.isArray(d.ist)) return { gelesen: false, wochen: [], glieder: [], sollVorschlag: null, genug: false };
  const P = jeWoche(d.prognose), I = jeWoche(d.ist);
  const heute = isoOk(d.montag_heute) ? d.montag_heute : "9999-12-31";
  const wochen = [...P.keys()].filter((m) => m < heute && I.has(m)).sort().slice(-LERNEN_WOCHEN);
  const glieder = [1, 2, 3].map((nr) => {
    const paare = wochen.map((m) => [P.get(m)[nr], I.get(m)[nr]]).filter(([p, i]) => p != null && p > 0 && i != null);
    if (!paare.length) return { nr, wochen: 0, bias: null, fehler: null, faktor: null };
    const rel = paare.map(([p, i]) => (i - p) / p);
    const bias = rel.reduce((s, x) => s + x, 0) / rel.length;
    const fehler = rel.reduce((s, x) => s + Math.abs(x), 0) / rel.length;
    const faktor = paare.length >= 2 ? R3(Math.min(FAKTOR_MAX, Math.max(FAKTOR_MIN, 1 + bias))) : null;
    return { nr, wochen: paare.length, bias: R3(bias), fehler: R3(fehler), faktor };
  });
  // le Soll général (part des heures commandées qui arrivent au bilan) : le maillon le plus profond mesuré (7, 6 ou 5) des
  // 4 dernières semaines closes, médiane — jamais au-dessus de 1, null sans 2 semaines
  const closes = [...I.keys()].filter((m) => m < heute).sort().slice(-LERNEN_WOCHEN);
  const anteile = closes.map((m) => { const w = I.get(m); const g = [7, 6, 5].find((n) => w[n] != null); return w[1] > 0 && g ? Math.min(1, w[g] / w[1]) : null; }).filter((x) => x != null);
  const sollVorschlag = anteile.length >= 2 ? R3(median(anteile)) : null;
  return { gelesen: true, wochen, glieder, sollVorschlag, sollWochen: anteile.length, genug: glieder.some((g) => g.faktor != null) };
}

/** La prévision d'un maillon corrigée par le facteur appris (sans facteur : la prévision telle quelle). */
export function prognoseKorrigiert(stunden, glied) {
  const s = num(stunden);
  if (s == null) return null;
  return glied && glied.faktor != null ? Math.round(s * glied.faktor * 10) / 10 : s;
}

/**
 * Les effets croisés mesurés d'un maillon g : { [j]: taux } pour j > g, depuis les parts hebdomadaires
 * (anteileAusHistorie : { [nr]: [part…] }, les plus anciennes d'abord ; le maillon 1 vaut 1).
 */
export function querwirkung(anteile = {}, g) {
  if (wirkungDatumAn()) return querwirkungDatiert(anteile, g, { median, R3 }); const reihe = (nr) => (nr === 1 ? null : (Array.isArray(anteile[nr]) ? anteile[nr] : []));
  const out = {};
  for (let j = g + 1; j <= 7; j += 1) {
    const rj = reihe(j);
    if (!rj || !rj.length) continue;
    const rg = reihe(g);
    const n = rg ? Math.min(rg.length, rj.length) : rj.length;
    const t = [];
    for (let k = 1; k <= n; k += 1) {
      const a = rg ? rg[rg.length - k] : 1;
      const b = rj[rj.length - k];
      if (a > 0 && b != null) t.push(Math.min(1, b / a));
    }
    if (t.length) out[j] = R3(median(t));
  }
  return out;
}

/** Ce qu'un gain de `stunden` au maillon g fait sur chaque maillon en aval. → [{ nr, stunden, taux }] */
export function querwirkungStunden(anteile, g, stunden) {
  const q = querwirkung(anteile, g);
  return Object.entries(q).map(([j, t]) => ({ nr: Number(j), taux: t, stunden: Math.round(stunden * t * 10) / 10 }));
}
