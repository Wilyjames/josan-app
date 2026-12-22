// VILLE-FRISTEN — les heures lues à l'écran (Europe/Berlin, TT.MM.JJJJ) : minutes epoch dedans, phrases dehors. PUR, aucune horloge.
import { berlinMinuten, berlinTeile, plusTage, istIsoTag, tagVon } from "../../../../v2/kern/zeit.js";

export { berlinMinuten, plusTage, istIsoTag, tagVon };
export const txt = (v) => (v == null ? "" : String(v)).trim();
export const liste = (x) => (Array.isArray(x) ? x.filter(Boolean) : []);
export const UHR = /^([01]?\d|2[0-3]):([0-5]\d)$/;
/** L'instant d'une heure du plan ; null : pas d'heure lisible. */
export const minute = (iso, uhr) => (istIsoTag(iso) && UHR.test(txt(uhr)) ? berlinMinuten(iso, txt(uhr).padStart(5, "0")) : null);
/** La fin d'un jour (date sans heure) : la dernière minute de ce jour à Berlin. */
export const tagesende = (iso) => (istIsoTag(iso) ? berlinMinuten(plusTage(iso, 1), "00:00") - 1 : null);
export const datumDe = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const wochentag = (iso) => TAGE[new Date(`${iso}T12:00:00Z`).getUTCDay()];

/** « heute, 18:00 Uhr » · « morgen, 05:15 Uhr » · « Do 24.12.2026, 18:00 Uhr » ; date sans heure : « heute » · « Do 24.12.2026 ». */
export function wannText(min, jetzt, { ganzerTag = false } = {}) {
  if (!Number.isInteger(min)) return "nicht gelesen";
  const t = berlinTeile(min), h = tagVon(jetzt), wort = t.tag === h ? "heute" : t.tag === plusTage(h, 1) ? "morgen" : `${wochentag(t.tag)} ${datumDe(t.tag)}`;
  return ganzerTag ? wort : `${wort}, ${t.uhr} Uhr`;
}
const teil = (n, eins, viele) => (n ? `${n} ${n === 1 ? eins : viele}` : "");
/** « 2 Tage 3 Std. » · « 1 Std. 20 Min. » · « 5 Min. » — deux unités au plus. */
export function dauerText(minuten) {
  const m = Math.abs(Math.round(minuten)), t = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), r = m % 60;
  return (t ? [teil(t, "Tag", "Tage"), teil(h, "Std.", "Std.")] : [teil(h, "Std.", "Std."), teil(r, "Min.", "Min.")]).filter(Boolean).join(" ") || "0 Min.";
}
/** Le reste jusqu'à une limite. */
export function restText(min, jetzt, { ganzerTag = false } = {}) {
  if (!Number.isInteger(min) || !Number.isInteger(jetzt)) return "Restzeit nicht gelesen";
  const d = min - jetzt;
  if (ganzerTag) { const n = Math.round((Date.parse(tagVon(min)) - Date.parse(tagVon(jetzt))) / 86400000); return n === 0 ? "läuft heute ab" : n > 0 ? `noch ${teil(n, "Tag", "Tage")}` : `seit ${teil(-n, "Tag", "Tagen")} abgelaufen`; }
  return d >= 0 ? `noch ${dauerText(d)}` : `seit ${dauerText(d).replace(/Tage/, "Tagen")} abgelaufen`;
}
