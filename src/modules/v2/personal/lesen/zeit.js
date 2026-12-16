// ============================================================
//  V2 · R-B · lecteur — l'heure murale de Berlin → minutes depuis epoch (CONTRAT §2).
//  RÉUTILISE `berlinInstant` et `berlinTeile` (lib/dates.js, sans supabase ni paie) et la règle de
//  `schichtSpanne` (lib/hotfixRuheWochengrenze1215.js) : fin ≤ début → lendemain ; heure RÉPÉTÉE (fin octobre) :
//  début à la première occurrence, fin à la seconde (« on ne fabrique pas du repos »). On ne l'importe pas :
//  ce module tire arbzg.js → woche.js → lohn.js, et la paie ne se charge pas ici. Un banc croise les deux.
// ============================================================
import { berlinInstant, berlinTeile, berlinTagPlus } from "../../../../lib/dates.js";

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const STUNDE = 3600000;

export function minutenVonHM(hhmm) {
  if (hhmm == null || hhmm === "") return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm).trim());
  if (!m) return null;
  const v = +m[1] * 60 + +m[2];
  return v >= 0 && v <= 1440 ? v : null;
}

/** L'instant (minutes depuis epoch) du jour `iso` à `minuten` après minuit à Berlin ; `frueh` : première occurrence. */
export function berlinMinuten(iso, minuten, frueh = false) {
  const m = ISO.exec(String(iso == null ? "" : iso));
  if (!m || !Number.isFinite(minuten)) return null;
  const d = berlinInstant(+m[1], +m[2], +m[3], 0, minuten);
  if (!d || isNaN(d)) return null;
  let t = d.getTime();
  if (frueh) {
    const a = berlinTeile(new Date(t - STUNDE)), b = berlinTeile(d);
    if (a && b && a.jahr === b.jahr && a.monat === b.monat && a.tag === b.tag && a.stunde === b.stunde && a.minute === b.minute) t -= STUNDE;
  }
  return Math.round(t / 60000);
}

/** Une Schicht (« HH:MM »–« HH:MM ») le jour `iso` → Segment ; heures illisibles : la journée de Berlin, `zeitGelesen: false`. */
export function schichtSegment(iso, von, bis) {
  const a = minutenVonHM(von), b = minutenVonHM(bis);
  if (a != null && b != null) {
    const s = berlinMinuten(iso, a, true);
    const e = berlinMinuten(iso, b <= a ? b + 1440 : b, false);
    if (s != null && e != null && e > s) return { von: s, bis: e, zeitGelesen: true };
  }
  return tagSegment(iso, false);
}

/** La journée civile de Berlin [00:00, 24:00) — 23 ou 25 Std. aux bascules. */
export function tagSegment(iso, zeitGelesen = true) {
  const s = berlinMinuten(iso, 0, true);
  const e = berlinMinuten(berlinTagPlus(iso, 1), 0, true);
  return s != null && e != null && e > s ? { von: s, bis: e, zeitGelesen } : null;
}

export { berlinTagPlus };
