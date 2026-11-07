// ============================================================
//  d-1 · MA v22 « Stunden v5 » (07.11.2026, B.dispo) — LA LOGIQUE, PURE.
//
//  Maquette : coord/maquette-ma-v22 @ c5961609e, docs/maquettes/ma-v22/index.html,
//  stunden() et stdDaySheet(). Rien n'est recalculé ici : chaque Einsatz arrive
//  de `MaStunden` (App.jsx) avec son REFLET `sp` (spiegelFuer, le même arbitre
//  que la paie) et sa date. Ce fichier ne fait que RANGER et NOMMER :
//    · la source de chaque ligne (abgerechnet · Ist · wird geprüft · Ist fehlt ·
//      geplant · läuft heute), dans l'ordre que la paie applique ;
//    · les mois de la navigation, les semaines du graphe, les compteurs.
//  « wird geprüft » : un relevé existe (von/bis) mais n'est pas « ok » — la paie
//  garde alors le plan (`istEinsatz`), et l'écran le dit au lieu de se taire.
//  « Ist fehlt » n'est dit que si le Befund a été LU (`sp.gemessen`) : tant
//  qu'il charge, on ne déclare pas un manque qu'on n'a pas pu constater.
// ============================================================
import { isoDay, monthKey, revDate } from "../../lib/dates.js";

/** Libellé et teinte de chaque source (maquette : SRC). */
export const QUELLE = {
  korr: ["abgerechnet", "o"],
  ist: ["Ist", "g"],
  pruef: ["wird geprüft", "o"],
  plan: ["Ist fehlt", "r"],
  geplant: ["geplant", "p"],
  heute: ["läuft heute", "o"],
  offen: ["Plan", "p"],   // Befund pas encore lu : ni « Ist » ni « Ist fehlt »
};

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const zwei = (n) => String(n).padStart(2, "0");
const sauber = (s) => (s == null ? "" : String(s).trim());

/** Marque d'un relevé, lue comme `lib/lohn.js` (istMarke) : `st`, sinon `abgleich`. */
export function releveMarke(rec) {
  if (!rec) return "";
  return sauber(rec.st != null ? rec.st : rec.abgleich);
}

/** Plage « 07:00 – 15:30 », vide quand une borne manque. */
export function plage(von, bis) {
  const a = sauber(von), b = sauber(bis);
  return a && b ? `${a} – ${b}` : "";
}

/** Vrai quand la plage passe minuit. */
export function istNacht(von, bis) {
  const a = sauber(von), b = sauber(bis);
  return !!(a && b && b <= a);
}

/**
 *  La source d'UNE ligne, dans l'ordre de la paie :
 *  abgerechnet (Lohn-Manager) → Ist bestätigt → relevé à prüfen → Plan.
 *  @param e        l'Einsatz avec `sp` (spiegelFuer)
 *  @param rec      le relevé (`befund.istFuer(e)`) ou null
 *  @param geplant  vrai quand la Schicht n'est pas finie
 *  @param heute    vrai quand elle tombe aujourd'hui
 */
export function quelleVon(e, rec, geplant, heute) {
  if (geplant) return heute ? "heute" : "geplant";
  const sp = (e && e.sp) || {};
  if (sp.abrechnung) return "korr";
  if (sp.istZeit) return "ist";
  if (rec && sauber(rec.von) && sauber(rec.bis) && releveMarke(rec) !== "ok") return "pruef";
  if (sp.gemessen === false) return "offen";
  return "plan";
}

/** Une ligne du Verlauf (et de la feuille du jour). */
export function zeileVon(e, { karte = null, geplant = false, jetzt = new Date() } = {}) {
  const d = e.date instanceof Date ? e.date : null;
  const heute = !!d && isoDay(d) === isoDay(jetzt);
  let rec;
  try { rec = karte && typeof karte.istFuer === "function" ? karte.istFuer(e) : null; } catch { rec = null; }
  const quelle = quelleVon(e, rec, geplant, heute);
  const sp = e.sp || {};
  const planText = plage(e.von, e.bis);
  const istText = sp.istZeit ? plage(sp.von, sp.bis) : (rec ? plage(rec.von, rec.bis) : "");
  const abr = sp.abrechnung || null;
  return {
    id: `${e.wi}|${e.block ?? ""}|${e.tag}|${isoDay(d)}`,
    date: d,
    mk: d ? monthKey(d) : "",
    wt: d ? WT[d.getDay()] : "",
    tm: d ? `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)}.` : "",
    baustelle: sauber(e.baustelle),
    funktion: sauber(e.funktion),
    planText,
    planNet: Number(e.net) || 0,
    istText,
    istNet: sp.istZeit && !abr ? (Number(sp.echt) || 0) : null,
    korr: abr ? { net: Number(sp.echt) || 0, grund: sauber(abr.text) || sauber(abr.label), von: sauber(abr.label) } : null,
    nacht: istNacht(e.von, e.bis),
    quelle,
    net: Number(sp.echt) || 0,
    geplant,
    heute,
    ziel: { wi: e.wi, block: e.block, tag: e.tag },
  };
}

/** Toutes les lignes, du plus récent au plus ancien pour le geleistet, et du
 *  plus proche au plus lointain pour le geplant. */
export function stundenZeilen(teil, { karte = null, jetzt = new Date() } = {}) {
  const t = teil || {};
  const geleistet = (t.geleistet || []).map((e) => zeileVon(e, { karte, geplant: false, jetzt }))
    .sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
  const geplant = (t.geplant || []).map((e) => zeileVon(e, { karte, geplant: true, jetzt }))
    .sort((a, b) => (a.date?.getTime() || 0) - (b.date?.getTime() || 0));
  return { geleistet, geplant };
}

/** Les mois de la navigation : ceux qui portent des lignes, plus le mois
 *  courant, du plus ancien au plus récent. */
export function monateFuer({ geleistet = [], geplant = [] }, jetzt = new Date()) {
  const s = new Set([monthKey(jetzt)]);
  for (const r of [...geleistet, ...geplant]) if (r.mk) s.add(r.mk);
  return [...s].filter(Boolean).sort();
}

/** Les chiffres d'UN mois : geleistet (net, n) et geplant (net). */
export function monatSumme({ geleistet = [], geplant = [] }, mk) {
  const g = geleistet.filter((r) => r.mk === mk);
  const p = geplant.filter((r) => r.mk === mk);
  return {
    net: g.reduce((s, r) => s + r.net, 0),
    n: g.length,
    plan: p.reduce((s, r) => s + r.net, 0),
  };
}

/** Le nombre de Schichten finies sans Ist-Zeit (le compteur rouge). */
export function istFehltZahl({ geleistet = [] }) {
  return geleistet.filter((r) => r.quelle === "plan").length;
}

/** Numéro de semaine ISO d'un lundi (« AAAA-MM-JJ » ou Date). */
export function kwVon(montag) {
  const m = montag instanceof Date ? montag : revDate(montag);
  if (!m) return null;
  const d = new Date(Date.UTC(m.getFullYear(), m.getMonth(), m.getDate()));
  const wt = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - wt);
  const j1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - j1) / 86400000 + 1) / 7);
}

/** Les barres du graphe : `proWoche` de MaStunden ({monday, net, plan}). */
export function wochenBalken(proWoche, jetzt = new Date()) {
  const heute = isoDay(jetzt);
  return (proWoche || []).map((w) => {
    const m = revDate(w.monday);
    const ende = m ? new Date(m.getTime() + 6 * 86400000) : null;
    const cur = !!(m && isoDay(m) <= heute && ende && isoDay(ende) >= heute);
    return { kw: kwVon(w.monday), v: Number(w.net) || 0, plan: Number(w.plan) || 0, cur, label: w.label || "" };
  });
}

/** Géométrie du graphe (maquette weekChart) — pure, pour être testée. */
export function balkenGeometrie(ws, { breite = 320, hoehe = 150, pad = 22, sollMin = 40 * 60 } = {}) {
  const top = Math.max(48 * 60, sollMin + 8 * 60, ...ws.map((w) => (w.v || 0) + (w.plan || 0)));
  const y = (v) => hoehe - 18 - (v / top) * (hoehe - 34);
  const bw = ws.length ? (breite - pad) / ws.length : 0;
  return {
    soll: y(sollMin),
    balken: ws.map((w, i) => {
      const x = pad + i * bw + bw * 0.18, ww = bw * 0.64;
      const yv = y(w.v), yp = y(w.v + w.plan);
      return { x, w: ww, yv, hv: hoehe - 18 - yv, yp, hp: yv - yp };
    }),
  };
}
