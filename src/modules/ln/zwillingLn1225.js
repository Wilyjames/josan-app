// 25.12.2026 · ZWILLING-SMART-2 — die fehlenden Tage einer Baustelle als Sachen des Zwillings (lib/zwilling/loesen/vertrag.js : « ln:<Montag>:<Kasten>-<Tag> »). PUR, liest nur, was der Schirm schon hält.
import { berlinTagPlus, isoDay } from "../../lib/dates.js";

/** tage : Einträge der Liste ({ bi, d, dd, title }). Ohne Datum oder ohne Platz im Plan : nicht dabei, es wird nichts geraten. */
export function lnSachen(tage) {
  return (Array.isArray(tage) ? tage : []).filter((e) => e && e.dd instanceof Date && !Number.isNaN(e.dd.getTime()) && Number.isInteger(e.bi) && Number.isInteger(e.d) && e.d >= 0 && e.d <= 6)
    .map((e) => ({ id: `ln:${berlinTagPlus(isoDay(e.dd), -e.d)}:${e.bi}-${e.d}`, ...(e.title ? { name: String(e.title) } : {}) }));
}
