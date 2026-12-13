// ============================================================
//  N4 · 13.12.2026 — ligne 134 du tableau final (concept ch. 7, « organe prévision : Bedarfsprognose, Vorschau,
//  Wochenprognose Kraftstoff, Machbarkeit »). La Wochenprognose Kraftstoff entre dans le Vorausblick : les 4 prochaines
//  KW du plan, l'argent de Tankgeld prévu par la brique qui existe (kraftstoff/wochenPrognose.js, via useWochenPrognosen).
//  Clé zwilling:vorausblick_kraftstoff_1213, AUS par défaut : AUS, rien n'est lu ni rendu.
//  Pur. Une prévision non calculée est « nicht gemessen » ; une Fahrt sans prix reste « offen », jamais 0 €.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { wochenTage } from "../../kraftstoff/verbrauchSchaetzung.js";
import { berlinTagPlus } from "../../../lib/dates.js";

export const VB_KRAFTSTOFF_SCHALTER = "zwilling:vorausblick_kraftstoff_1213";
export function vbKraftstoffAn() { try { return schalterAn(VB_KRAFTSTOFF_SCHALTER) === true; } catch { return false; } }

export const VB_KS_TAGE = 28;

/** La semaine ISO (numéro) d'un jour « YYYY-MM-DD ». */
export function isoKw(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const wt = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - wt + 3);
  const j1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((d - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
}

/** Les semaines du plan qui touchent les 28 prochains jours (aujourd'hui compris), dans l'ordre, au plus 4. */
export function naechsteWochen(weeks, heute) {
  if (!Array.isArray(weeks) || !/^\d{4}-\d{2}-\d{2}$/.test(String(heute || ""))) return null;
  const bis = berlinTagPlus(heute, VB_KS_TAGE - 1);
  return weeks.filter((w) => { const t = w ? wochenTage(w) : []; return t.length === 7 && t[6] >= heute && t[0] <= bis; })
    .sort((a, b) => (wochenTage(a)[0] < wochenTage(b)[0] ? -1 : 1)).slice(0, 4);
}

/**
 * → { stand: "nicht_gemessen" } | { stand: "gemessen", wochen: [{ tag, kw, ab, eur, fahrten, offen, geschaetzt, vollstaendig }], summe }
 * `prognosen` : { [weekTag]: wochenPrognose } (null = pas calculé) ; `wochen` : naechsteWochen(...).
 */
export function kraftstoffVorausblick(prognosen, wochen) {
  if (!prognosen || !Array.isArray(wochen)) return { stand: "nicht_gemessen" };
  const liste = wochen.map((w) => {
    const p = prognosen[w.tag];
    const s = (p && p.summe) || null;
    const ab = wochenTage(w)[0] || "";
    if (!s) return { tag: w.tag, kw: isoKw(ab), ab, eur: null, fahrten: null, offen: null, geschaetzt: 0, vollstaendig: false };
    return { tag: w.tag, kw: isoKw(ab), ab, eur: s.anzahl ? s.eur : 0, fahrten: s.anzahl, offen: s.offen, geschaetzt: s.geschaetzt || 0,
      vollstaendig: !!s.vollstaendig };
  });
  const bekannt = liste.filter((x) => x.fahrten != null);
  const summe = bekannt.length ? Math.round(bekannt.reduce((t, x) => t + (x.eur || 0) * 100, 0)) / 100 : null;
  return { stand: "gemessen", wochen: liste, summe, offen: bekannt.reduce((t, x) => t + (x.offen || 0), 0),
    vollstaendig: bekannt.length === liste.length && liste.every((x) => x.vollstaendig) };
}

/** « 1.234,50 € » */
export const euroDe = (x) => (x == null || !Number.isFinite(+x) ? "" : `${(+x).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`);
