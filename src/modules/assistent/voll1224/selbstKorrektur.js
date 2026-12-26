// S2, 25.12.2026 (Prüfung von Z0) — WER SICH IM SATZ VERBESSERT, MEINT DAS ZWEITE. « Gib Enno 300 Euro Vorschuss, nein 400 » → 400 ; « 10 Helme, ne 20 » → 20 ; « Setz Enno, nein Bruno, am Montag … ein » → Bruno ;
// « um 9, ich meine 10 Uhr » → 10 Uhr. Ersetzt wird nur Gleiches durch Gleiches : Tag, Uhrzeit, Zahl, Person, Baustelle. Steht nach dem « nein » nichts davon, bleibt der Satz, wie er ist. PUR.
import { merk } from "../../../lib/assistent/lauf1226.js";
import { txt, klein, maVon, orteIm, TAGWORT } from "../handelnBueroHilfe.js";

const WENDE = /(?:[\s,.;–-]*(?:\s|,)(?:nein|nee|nö|noi|ne\s+wart(?:e|et)?|ne\s+moment|quatsch|falsch|sorry|korrektur|korrigiere|ich\s+mein(?:e|te)?|besser\s+gesagt|vielmehr|äh+m?\s+nein)|[\s,]*\soder\s+(?:mach\S*|nimm|lieber|besser|doch)|\s*,\s*(?:ne\s+wart(?:e|et)?|ne\s+moment|moment|wart(?:e|et)?|ne|na|nä|noi|nö|doch|äh+m?|besser|lieber|halt|stopp))(?=[\s,:;.–-])[\s,:;.–-]*(?:(?:nein|doch|lieber|besser|ich\s+mein(?:e|te)|halt|quatsch|falsch|stopp|moment|wart(?:e|et)?)(?=[\s,])[\s,]*)*/iu;   // MA-1 25.12 : « ne quatsch, mittwoch »
const EINHEIT = "€|euro|stück|stk\\.?|uhr|stunden?|std\\.?|minuten?|km|kilometer|liter|l|tage?|nächte|leute|mann|personen|%|prozent", WORT = "(?:andert|(?:ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)ein)halb|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|fünfzehn|zwanzig|dreißig";
const MONAT = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember";
const VOR = "(?:(?:um|am|auf|für|bis|nach|in|den|dem|die|der|mit|an|von|zum|ab|seit|vom|gegen|bis\\s+zum|nur|erst|doch)\\s+)?";
const muster = (w) => w.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/\s+/gu, "\\s+");
const TAG = `(?:${TAGWORT})`, UHR = "\\d{1,2}[:.][0-5]\\d(?:\\s*uhr)?|\\d{1,2}\\s*uhr", ZAHL = `\\d+(?:[.,]\\d+)*(?!\\.?\\d*\\.)`;
/** Die Arten, in der Reihenfolge der Prüfung : [Name, Muster rechts, Muster links]. */
function arten(welt) {
  const namen = maVon(welt).flatMap((m) => { const n = txt(m && m.name); return n ? [n, n.split(/\s+/u)[0], n.split(/\s+/u).at(-1)] : []; }).filter((x) => x.length > 2), orte = orteIm(welt).flatMap((o) => [o, o.split(/[\s-]+/u)[0]]).filter((x) => x.length > 3), je = (l) => [...new Set(l)].sort((a, b) => b.length - a.length).map(muster).join("|");
  return [["tag", TAG, TAG], ["wievielter", ORDNUNG, ORDNUNG], ["uhr", UHR, `${UHR}|\\d{1,2}`], ["zahl", `(?:${ZAHL}|${WORT})`, `(?:${ZAHL}|${WORT})`], ["person", je(namen), je(namen)], ["ort", je(orte), je(orte)]].filter((a) => a[1]);
}
const ORDNUNG = "(?:(?:\\p{L}*(?:zigst|zehnt|elft|zwölft)|erst|zweit|dritt|viert|fünft|sechst|siebt|siebent|acht|neunt)(?:en|er|e))";   // « am zweiundzwanzigsten, ne halt, am neunundzwanzigsten »
const REST = (r) => r.replace(/^[\s,;.–-]+/u, (z) => (z.includes(",") || z.trim() === "" ? " " : z));
/** A4 25.12 : « N-006, nein 007 » → N-007 ; « die Heizung, nein die Dusche » → die Dusche ; « um sechs nein um halb sechs » → um halb sechs. Nur Gleiches gegen Gleiches. */
const NEIN = "[\\s,]+(?:äh+m?,?\\s+)?(?:nein|nee),?\\s+(?:doch\\s+|lieber\\s+)?", ART = "(?:die|der|das|dem|den|beim|bei\\s+(?:der|dem)|am|zum|zur)";
/** Z1 26.12 (Z0) : « der Bus fünf äh sechs », « Kombi 3, nee 4 » : die zweite Nummer gilt, das Wort davor bleibt. Auch in einer Frage (lib/assistent/freieSaetze1225.js liest dasselbe). */
const NUMMER = "(?:\\d{1,3}|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)";
const FZW = "kombi|bus|kastenwagen|kleinwagen|transporter|sprinter|pritsche|haus|zimmer", ANDERE_NR = new RegExp(`(^|\\s)(${FZW})\\s+${NUMMER}[\\s,]+(?:äh+m?[\\s,]+)?(?:nein|nee|ne|quatsch|äh+m?)[\\s,]+(?:(?:der|den|dem|die)\\s+)?(?:(${FZW})\\s+)?(${NUMMER})(?![\\p{L}\\d.:]|\\s*(?:uhr|euro|€|km|kilometer|liter|stunden|tage))`, "giu");
export const nummerKlar = (t) => String(t == null ? "" : t).replace(ANDERE_NR, (g, v, a, b, n) => `${v}${b || a} ${n}`);
const PAAR = [
  [new RegExp(`(^|\\s)([NAP]-?)\\d{1,5}${NEIN}(?:[NAP]-?)?(\\d{1,5})(?![\\d.:]|\\s*(?:euro|€|uhr))`, "giu"), "$1$2$3"],
  [new RegExp(`(^|\\s)um\\s+[^\\s,]+(?:\\s+[^\\s,]+)?${NEIN}um\\s+(?=halb|viertel|dreiviertel)`, "giu"), "$1um "],
  [new RegExp(`(^|\\s)${ART}\\s+(\\p{L}+)${NEIN}(${ART}\\s+(?!nicht)\\p{L}+)(?!\\p{L})`, "giu"), "$1$3"],
];
/** « fährt bei, äh, Cleo mit » : nach « bei », « nach », « den » fehlt noch das Wort. Das « äh » verbessert nichts. */
const LAUT = /((?:^|\s)(?:beim?|nach|vom?|von|am|an|den|dem|der|die|das|zum|zur|im|in|ab|bis|für|mit))[\s,]+äh+m?[\s,]+(?=\S)/giu;
export function selbstKorrektur(...a) { return merk("selbstKorrektur", a, () => selbstKorrekturEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function selbstKorrekturEinmal(roh, welt = null) {
  const q0 = nummerKlar(txt(roh)).replace(LAUT, "$1 "); if (!q0 || q0.length > 400 || /\?\s*$/u.test(q0)) return null; const paar = PAAR.reduce((s, [re, z]) => s.replace(re, z), q0), l = paar !== q0 ? eine(paar, welt) || paar.replace(/[\s,]+äh+m?[\s,]+/giu, " ").replace(/(\bN-\d+),\s+(?=ist\s)/u, "$1 ") : eine(q0, welt); if (l) return l;
  // « das Budget vom Projekt, äh, Übungstal auf 50000, nein 55000 » : ein « äh » ohne Verbesserung ist nur ein Laut
  const ohne = q0.replace(/^äh+m?[\s,]+/iu, "").replace(/[\s,]+äh+m?[\s,]+/giu, " "); return ohne === txt(roh) ? null : eine(ohne, welt) || ohne;
}
function eine(q, welt) {
  const m = WENDE.exec(q); if (!m || m.index < 3) return null; const links = q.slice(0, m.index), rechts = q.slice(m.index + m[0].length); if (!rechts) return null;
  const D = `\\d{1,2}(?:\\.\\s*(?:(?:${MONAT})(?!\\p{L})|\\d{1,2}(?:\\.(?:\\d{4})?|(?=$)))|\\.)?`, SP = `(${D})(\\s*(?:bis|-|–)\\s*(?:zum\\s+)?)(${D})`, neu = new RegExp(`^(?:vom\\s+)?${SP}(?=$|[\\s,])(?!\\s*(?:\\d|uhr))`, "iu").exec(rechts), alt = neu && [...links.matchAll(new RegExp(`(^|\\s)${SP}(?=$|[\\s,])(?!\\s*uhr)`, "giu"))].at(-1);   // « 3. bis 7. März, ne warte, 4. bis 8. » : beide Tage sind neu ; ein nicht genannter Monat bleibt
  if (alt) { const tag = (n, a) => (/^\d{1,2}\.?$/u.test(n) ? n.replace(/\.$/u, "") + a.replace(/^\d+/u, "") : n); return `${links.slice(0, alt.index)}${alt[1]}${tag(neu[1], alt[2])}${alt[3]}${tag(neu[3], alt[4])}${links.slice(alt.index + alt[0].length)}${REST(rechts.slice(neu[0].length))}`.trim(); }
  const nurTag = /^(?:am\s+|den\s+|der\s+)?(\d{1,2})\.(?=$|[\s,])\s*(.*)$/iu.exec(rechts), datum = nurTag && +nurTag[1] < 32 && !new RegExp(`^(?:\\d|${MONAT})`, "iu").test(nurTag[2]) ? [...links.matchAll(new RegExp(`(^|\\s)\\d{1,2}(\\.\\s*(?:(?:${MONAT})(?!\\p{L})|\\d{1,2}\\.))`, "giu"))].at(-1) : null;   // S5 25.12 : « am 12. Januar, ne wart, am 13. » : der Monat bleibt
  if (datum) return `${links.slice(0, datum.index)}${datum[1]}${nurTag[1]}${datum[2]}${links.slice(datum.index + datum[0].length)}${nurTag[2] ? ` ${nurTag[2]}` : ""}`.trim();
  for (const [art, re, reL] of arten(welt)) {
    const r = new RegExp(`^${VOR}(${re})(?:(?<e>\\s*(?:${EINHEIT})))?(?=$|[\\s,.;!])`, "iu").exec(rechts); if (!r) continue;
    const alle = [...links.matchAll(new RegExp(`(^|[\\s,(„"])(${reL})(\\s*(?:${EINHEIT})(?=$|[\\s,.;!]))?(?=$|[\\s,.;!:)“"])`, "giu"))], l = alle.at(-1); if (!l) continue;
    const wert = r[1].replace(/\.$/u, (p) => (art === "tag" ? p : "")), einheit = art === "zahl" ? txt(r.groups.e || l[3] || "") : "", rest = REST(rechts.slice(r[0].length)).replace(/^\.$/u, "");
    const neuW = art === "uhr" && /uhr/iu.test(l[0]) && !/uhr/iu.test(wert) ? `${wert} Uhr` : wert, satz = `${links.slice(0, l.index)}${l[1]}${neuW}${einheit ? ` ${einheit}` : ""}${links.slice(l.index + l[0].length)}${rest}`.replace(/\s{2,}/gu, " ").replace(/\s+([,.!])/gu, "$1").trim();
    return klein(satz) === klein(q) ? null : satz;
  }
  return null;
}

const WAGEN = "(?:bus|kombi|kasten(?:wagen)?|kleinwagen|transporter|sprinter)\\s*\\d{1,3}(?!\\d)", WTAG = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?!\\p{L})", MTAG = "(?:(?:ende|anfang|mitte)\\s+)?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?!\\p{L})", ARTIKEL = "(?:(?:mit|vom|von|am|des|dem|den|der|die|das)\\s+){0,2}";
const WEG = [WAGEN, WTAG, MTAG].map((w) => [new RegExp(`(?:^|[\\s,])(?:(?:an)?statt|anstelle|nicht(?:\\s+mehr)?)\\s+${ARTIKEL}${w}(?:\\s+ende)?`, "giu"), new RegExp(w, "iu")]);
/** A4 25.12 : was die Person selbst verwirft, muss nicht auf der Karte stehen. « statt Kombi 3 den Bus 6 » : nur der Bus 6 ; « nicht Freitag, erst der 16. » : nur der 16., und der ist, am 25. gesagt, der des nächsten Monats.
 *  Weg fällt nur, wofür im selben Satz etwas Gleiches (oder ein Datum) bleibt. */
export function ohneVerworfenes(roh, heute = "") {
  let s = txt(roh); for (const [re, art] of WEG) { const r = s.replace(re, " "); if (r !== s && (art.test(r) || /(?:^|\s)\d{1,2}\.(?!\d{3})/u.test(r))) s = r.replace(/\s{2,}/gu, " ").trim(); }
  const [j, m, t] = txt(heute).split("-").map(Number); if (t && /weiter|verlänger|länger|ende|endet|fertig|läuft|dauert/iu.test(s)) s = s.replace(/(erst\s+(?:der|am)\s+|bis\s+(?:zum\s+)?)(\d{1,2})\.(?=\s*(?:$|[.,;!]))(?!\d)/giu, (g, v, n) => (Number(n) < t ? `${v}${String(n).padStart(2, "0")}.${String((m % 12) + 1).padStart(2, "0")}.${m === 12 ? j + 1 : j}` : g));
  return s;
}
