// « FREITAG », GESAGT AN EINEM FREITAG (SMART-1, 25.12.2026) — EINE Regel für alle Lesarten : ein Auftrag fragt « Heute oder in einer Woche? » mit zwei Knöpfen ;
// eine Frage bekommt die Antwort für heute und einen Knopf « Nächsten Freitag ». « nächsten Freitag » heißt immer in sieben Tagen.
import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js";
import { antwortBauen } from "./rechnen.js";
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], ALLE = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)";
/** Ein anderer Tag, ein Datum, ein Takt oder die Vergangenheit : dann ist der Wochentag nicht offen. */
const KLAR = /(?:^|[^\p{L}])(?:heute|morgen|übermorgen|gestern|vorgestern|nächste[nrsm]?|kommende[nrsm]?|diese[nrsm]?|letzte[nrsm]?|vergangene[nrsm]?|vorige[nrsm]?|jede[nrsm]?|alle|immer|war|waren|hatte|hatten|kw|wochen?)(?![\p{L}])|\d\.\s?\d|\d{4}-\d{2}/iu;
/** → `null` · { wort, heute, dann } (Anzeigetage) : der Satz nennt genau den Wochentag von heute, und sonst keinen Tag. */
export function wochentagHeute(satz, jetzt = new Date()) {
  const s = String(satz || ""), h = berlinTag(jetzt), wort = TAGE[new Date(`${h}T12:00:00Z`).getUTCDay()]; if (!s || KLAR.test(s)) return null;
  const da = [...s.matchAll(new RegExp(`(?:^|[^\\p{L}])(${ALLE})(?![\\p{L}])`, "giu"))]; if (da.length !== 1 || da[0][1].toLowerCase() !== wort.toLowerCase()) return null;
  return { wort, heute: anzeigeTag(h), dann: anzeigeTag(berlinTagPlus(h, 7)) };
}
/** Derselbe Satz, mit dem Datum an der Stelle des Wochentags. */
export function mitDatum(satz, w, datum) {
  return String(satz).replace(new RegExp(`(^|[^\\p{L}])((?:am|bis|bis\\s+zum|zum|ab|vom|von|für|seit|den|der|dem)\\s+)?${w.wort}(?![\\p{L}])`, "iu"), (_, v, vor) => `${v}${vor || (v ? "am " : "Am ")}${datum}`);
}
/** Die Karte trägt heute oder denselben Tag in einer Woche, gesagt war nur der Wochentag : die Rückfrage ; sonst `null`. `text` : was auf der Karte steht. */
export function tagFragen(satz, text, jetzt = new Date()) {
  const w = wochentagHeute(satz, jetzt), u = /(?:^|\s)(?:um|ab|gegen)\s+(\d{1,2})(?:[:.](\d{2}))?(?:\s*uhr)?(?![\d.])/iu.exec(String(satz || "")); if (u && w && `${u[1].padStart(2, "0")}:${u[2] || "00"}` <= new Date(jetzt).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" })) return null;   // heute schon vorbei : es bleibt nur nächste Woche
  if (!w || ![w.heute, w.dann, w.heute.slice(0, 6), w.dann.slice(0, 6)].some((d) => String(text).includes(d))) return null;
  return { ohneWort: true, ...antwortBauen(`Heute ist ${w.wort}. Welchen Tag meinst du?`, { mehr: ["Es ist noch nichts eingetragen."], chips: [{ text: `Heute, ${w.heute.slice(0, 6)}`, frage: mitDatum(satz, w, w.heute) }, { text: `In einer Woche, ${w.dann.slice(0, 6)}`, frage: mitDatum(satz, w, w.dann) }] }) };
}
/** Unter der Antwort für heute : der Knopf für dieselbe Frage in sieben Tagen. Dieselbe Antwort (dasselbe Objekt), wenn der Satz einen klaren Tag nennt. */
export function mitNaechstem(satz, f, jetzt = new Date()) {
  if (!f || f.art === "praezisierung" || !Array.isArray(f.saetze) || !f.saetze.length) return f; const w = wochentagHeute(satz, jetzt); if (!w) return f;
  const t = f.saetze.map((s) => (s && s.text) || "").join(" "); if (![w.heute, w.heute.slice(0, 6), "heute", "Heute"].some((d) => t.includes(d))) return f;
  return { ...(f.vorschlaege && f.vorschlaege.length ? {} : { vorschlagTitel: "Anderer Tag" }), ...f, vorschlaege: [...(f.vorschlaege || []), { text: `Nächsten ${w.wort}, ${w.dann.slice(0, 6)}`, frage: mitDatum(satz, w, w.dann) }] };
}
