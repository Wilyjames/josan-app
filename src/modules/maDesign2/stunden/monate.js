// ============================================================
//  09.11.2026 · MA-DESIGN-2c (Proprietaire en prod, via A 23:58Z) — « Stunden : impossible de passer d'un mois à l'autre ».
//  Avant : la liste des mois ne gardait que ceux où le compte avait des Einsätze dans la période de paie, sans avenir
//  (n°44) — dans le monde réel (peu de données) et vide, il ne restait que le mois courant : les deux flèches éteintes.
//  Maintenant : une suite CONTINUE de mois, du plus ancien entre « 11 mois avant » et le premier mois avec des données,
//  jusqu'au plus tardif entre « le mois suivant » et le dernier mois planifié. Un mois sans Einsatz montre 0:00 —
//  une vraie valeur, rien d'inventé. Pure, bornée (au plus 36 mois).
// ============================================================

const zuZahl = (k) => { const m = /^(\d{4})-(\d{2})$/.exec(String(k || "")); return m ? +m[1] * 12 + (+m[2] - 1) : null; };
const zuKey = (n) => `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}`;

/** Les mois de Stunden, « AAAA-MM » triés, sans trou. `jetzt` : le mois courant ; `keys` : les mois des Einsätze. */
export function monatsBereich(jetzt, keys = [], { zurueck = 11, vor = 1, hoechstens = 36 } = {}) {
  const n0 = zuZahl(jetzt); if (n0 == null) return [];
  const ns = keys.map(zuZahl).filter((n) => n != null);
  let von = Math.min(n0 - zurueck, ...ns), bis = Math.max(n0 + vor, ...ns);
  if (bis - von + 1 > hoechstens) { von = Math.max(von, n0 - (hoechstens - 1 - vor)); bis = Math.min(bis, von + hoechstens - 1); }
  const out = []; for (let n = von; n <= bis; n++) out.push(zuKey(n)); return out;
}

// ============================================================
//  11.11.2026 · AUDIT MOD-MA-DESIGN — les huit semaines de « Netto je Woche » (six passées, celle-ci, la suivante).
//  Une semaine va de SON lundi 00:00 au lundi suivant 00:00, par date calendaire — jamais « + 7 × 24 h » : la semaine
//  du passage à l'heure d'été n'a que 167 h, et le lundi d'après (29.03.2027) tombait dans la barre de la semaine d'avant.
//  Banc : __tests__/audit1111-wochenbalken-zeitumstellung.test.js.
// ============================================================
import { isoDay, isoWeek } from "../../../lib/dates.js";

export function wochenRaster(jetzt) {
  const mo = new Date(jetzt); mo.setHours(0, 0, 0, 0); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
  const f = [];
  for (let k = -6; k <= 1; k++) {
    const d = new Date(mo); d.setDate(d.getDate() + k * 7);
    const e = new Date(d); e.setDate(e.getDate() + 7);
    f.push({ key: isoDay(d), kw: String(isoWeek(d)), von: d.getTime(), bis: e.getTime(), v: 0, plan: 0, cur: k === 0 });
  }
  return f;
}

/** La semaine (son lundi) est-elle celle d'aujourd'hui ? Par la date : « KW 1 » existe chaque année. */
export const wocheLaeuft = (f, montag) => { const d = montag ? new Date(montag) : null; return !!d && !!(wocheFuer(f, d) || {}).cur; };

/** La semaine du graphique où tombe `date` ; null hors des huit semaines ou sans date. */
export function wocheFuer(f, date) {
  const t = date instanceof Date ? date.getTime() : NaN;
  return (f || []).find((x) => t >= x.von && t < x.bis) || null;
}
