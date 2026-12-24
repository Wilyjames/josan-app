// JOSAN HANDELN 12 (Z4, 24.12.2026) — kleine Leser für Lohn und Zeiten : ein vergangener Tag, Stunden, der Grund nach « : ». PUR.
import { txt } from "../handelnBueroHilfe.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

/** Was nach « : », « wegen », « weil » oder « Grund » steht. */
export const grundIm = (satz) => txt((/(?::\s+|\bwegen\s+|\bweil\s+|\bgrund:?\s+)(.+?)[.!]*$/iu.exec(satz) || [])[1]);
/** Der Satz ohne seinen Grund : ein Name oder ein Tag im Grund zählt nicht. */
export const ohneGrund = (satz) => txt(satz.replace(/(?::\s+|,?\s*\bwegen\s+|,?\s*\bweil\s+|,?\s*\bgrund:?\s+).+$/iu, ""));
export const zahlText = (n) => Number(n).toLocaleString("de-DE", { maximumFractionDigits: 2 });
/** « 8,5 Stunden », « 8:30 Stunden », « 9 h » → 8.5 ; keine : null. */
export function stundenIm(satz) { const m = /(\d{1,3})(?::([0-5]\d)|[.,](\d{1,2}))?\s*(?:stunden?|std\.?|h)(?![\p{L}])/iu.exec(txt(satz)); if (!m) return null; const n = Number(m[1]) + (m[2] ? Number(m[2]) / 60 : m[3] ? Number(`0.${m[3]}`) : 0); return n > 0 ? Math.round(n * 100) / 100 : null; }
const WT = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"];
const iso = (j, m, t) => { const s = `${j}-${String(m).padStart(2, "0")}-${String(t).padStart(2, "0")}`, d = new Date(`${s}T12:00:00Z`); return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s ? null : s; };
/** Ein Tag, der schon war (oder heute) : « 08.12. », « 08.12.2026 », « gestern », « am Montag » = der letzte Montag. Sonst null. */
export function tagVergangen(satz, jetzt) {
  const s = txt(satz), heute = berlinTag(jetzt), m = /(?:^|[^\d.])(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2}(?!\d))?/u.exec(s); if (m) return datum(m, heute);
  if (/\bvorgestern\b/iu.test(s)) return berlinTagPlus(heute, -2); if (/\bgestern\b/iu.test(s)) return berlinTagPlus(heute, -1); if (/\bheute\b/iu.test(s)) return heute;
  const w = WT.findIndex((x) => new RegExp(`\\b${x}\\b`, "iu").test(s)); if (w < 0) return null; const h = new Date(`${heute}T12:00:00Z`).getUTCDay(); return berlinTagPlus(heute, -(((h - w + 6) % 7) + 1));
}
function datum(m, heute) { const j = m[3] ? (m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3])) : Number(heute.slice(0, 4)), t = iso(j, Number(m[2]), Number(m[1])); if (!t) return null; return !m[3] && t > heute ? iso(j - 1, Number(m[2]), Number(m[1])) : t; }
