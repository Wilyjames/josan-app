// PLAN 1222 · HAND — la saisie d'un geste → ses werte (pur ; lu par HandGesten.jsx et les bancs).
import { txt } from "./form.js";

const zahl = (v) => { const t = txt(v), n = Number(/,/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t); return t !== "" && Number.isFinite(n) ? n : null; };
/** « 5.1.2027 » ou « 05.01.2027 » → 2027-01-05 ; null : pas une date. */
export const datumLesen = (v) => { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(txt(v)); if (!m) return null; const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : null; };
/** La saisie → les werte du geste ; `fehlt` : le premier champ obligatoire sans valeur valable. */
export function werteAus(geste, wahl) {
  const w = { ...geste.werte }; let fehlt = "";
  for (const f of geste.felder) {
    const o = wahl[f.k] || null, v = o && f.art === "zahl" ? { ...o, id: zahl(o.id) } : o && f.art === "datum" ? { ...o, id: datumLesen(o.id) } : o;
    if (!v || v.id === null || txt(v.id) === "") { if (!fehlt && (f.pflicht || (o && txt(o.id) !== ""))) fehlt = f.art === "datum" ? `${f.name} (TT.MM.JJJJ)` : f.name; continue; }
    Object.assign(w, f.setzt(typeof v.id === "string" ? { ...v, id: v.id.trim() } : v));
  }
  return { werte: w, fehlt };
}
