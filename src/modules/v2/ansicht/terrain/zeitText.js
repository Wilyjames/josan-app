// V2-TERRAIN · zeitText.js — dates et heures en texte allemand, sans fuseau caché (le jour ISO est lu tel quel). PUR.
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const z2 = (n) => String(n).padStart(2, "0");

/** « 2026-12-16 » → « Mi 16.12. » ; illisible → "". */
export function tagText(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return `${TAGE[d.getUTCDay()]} ${m[3]}.${m[2]}.`;
}

/** « 07:00-15:00 », « 7:00 – 15:00 Uhr » → « 07:00 » (le début) ; illisible → "". */
export function beginnText(uhrzeit) {
  const m = /(\d{1,2})[:.](\d{2})/.exec(String(uhrzeit || ""));
  return m && +m[1] < 24 && +m[2] < 60 ? `${z2(+m[1])}:${m[2]}` : "";
}

/** Une heure de Berlin « HH:MM » pour un instant (ms) ; illisible → "". */
export function uhrText(ms, zone = "Europe/Berlin") {
  if (!Number.isFinite(ms)) return "";
  try { return new Intl.DateTimeFormat("de-DE", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms)); } catch { return ""; }
}
