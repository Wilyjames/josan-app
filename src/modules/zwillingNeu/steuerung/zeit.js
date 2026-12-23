// Z2-STEUERUNG — les jours et les heures à Berlin (été comme hiver). PUR.
const TAG = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const UHR = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const gut = (x) => { const d = new Date(x == null || x === "" ? NaN : x); return Number.isNaN(d.getTime()) ? null : d; };
/** « 2026-12-23 », à Berlin ; "" si illisible. */
export const tagVon = (x) => { const d = gut(x); return d ? TAG.format(d) : ""; };
export const uhrVon = (x) => { const d = gut(x); return d ? UHR.format(d) : ""; };
/** Le lundi de la semaine de cet instant, « 2026-12-21 ». */
export function montagVon(x) {
  const t = tagVon(x); if (!t) return "";
  const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
export const datum = (tag) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(tag || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
/** « heute, 08:10 » ou « 22.12.2026, 17:05 ». */
export function wann(x, jetzt) { const t = tagVon(x); return !t ? "" : `${t === tagVon(jetzt) ? "heute" : datum(t)}, ${uhrVon(x)}`; }
