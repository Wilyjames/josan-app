// 25.12.2026 · ZWILLING-SMART-2 — die fehlenden Tage einer Baustelle als Sachen des Zwillings (lib/zwilling/loesen/vertrag.js : « ln:<Montag>:<Kasten>-<Tag> »). PUR, liest nur, was der Schirm schon hält.
import { berlinTagPlus, isoDay } from "../../lib/dates.js";

/** tage : Einträge der Liste ({ bi, d, dd, title }). Ohne Datum oder ohne Platz im Plan : nicht dabei, es wird nichts geraten. */
export function lnSachen(tage) {
  return (Array.isArray(tage) ? tage : []).filter((e) => e && e.dd instanceof Date && !Number.isNaN(e.dd.getTime()) && Number.isInteger(e.bi) && Number.isInteger(e.d) && e.d >= 0 && e.d <= 6)
    .map((e) => ({ id: `ln:${berlinTagPlus(isoDay(e.dd), -e.d)}:${e.bi}-${e.d}`, ...(e.title ? { name: String(e.title) } : {}) }));
}
/** Was die Entscheidung über einen Nachweis nach sich zieht, vor dem « Ja » (`liste` : die Tage der Woche, wie der Schirm sie zeigt). Deckt er mehrere Tage, wird nichts gezählt : "". */
export function lnDanach(liste, e, ja) {
  if (!e || !e.title) return ""; if (!ja) return "Der Tag bleibt ohne gültigen Nachweis und kann noch nicht abgerechnet werden.";
  const zr = e.rec && e.rec.zeitraum; if (zr && zr.von && String(zr.bis || zr.von) !== String(zr.von)) return "";
  const n = (Array.isArray(liste) ? liste : []).filter((x) => x && x.bi === e.bi && x.key !== e.key && x.title === e.title && x.needsLn).length;
  return !n ? `Danach ist für ${e.title} in dieser Woche jeder Nachweis da.` : n === 1 ? `Für ${e.title} ist in dieser Woche danach noch 1 Nachweis offen.` : `Für ${e.title} sind in dieser Woche danach noch ${n} Nachweise offen.`;
}
