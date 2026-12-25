// S1, 25.12.2026 (Chef : « mots professionnels et explicites ») — DER AUFTRAG IM STIL EINES BÜROS : « Elif Übungsberg am Samstag, 26.12.2026, aus dem Einsatzplan nehmen. »
// Das Tun steht als Grundform am Ende, der Tag steht doppelt da (« morgen, Freitag, 25.12.2026 »). Daraus wird der Satz, den die Aufträge schon lesen (« Nimm … am 26.12.2026 aus dem Plan »).
// Eine Zeile je Tun, kein Name, kein ganzer Satz. Was in keiner Zeile steht, bleibt, wie es gesagt wurde. PUR : hier wird nichts geschrieben.
import { txt, maVon, orteImSatz } from "./handelnBueroHilfe.js"; import { genannte } from "./voll1224/kartenWache.js";

const WT = "(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)", DAT = "\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?";
const DOPPELT = new RegExp(`(?:(?:heute|morgen|übermorgen)\\s*,\\s*)?${WT}\\s*,\\s*(?:den\\s+)?(${DAT})\\s*,?`, "giu"), TAG_DATUM = new RegExp(`(?:heute|morgen|übermorgen)\\s*,\\s*(?:den\\s+)?(${DAT})\\s*,?`, "giu");
const PAAR = new RegExp(`(?:für|am|vom)\\s+(?:den\\s+)?(${DAT})\\s*,?\\s*und\\s+(?:am\\s+)?(${DAT})`, "iu"), FUER_TAG = new RegExp(`\\bfür\\s+(?:den\\s+)?(?=${DAT})`, "giu");
const isoVon = (d) => { const [t, m, j] = d.split("."); return Date.UTC(+(j || 2000), +m - 1, +t); };
/** « für morgen, Freitag, 25.12.2026, » → « am 25.12.2026 » ; zwei Tage hintereinander → « vom … bis … ». Das Kennzeichen neben dem Namen des Autos sagt nichts Neues. */
export function tageGerade(roh) {
  let s = txt(roh).replace(DOPPELT, "$1 ").replace(TAG_DATUM, "$1 ").replace(FUER_TAG, "am ").replace(/\s*\((?:Bereich\s[^)]*|[A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\s?\d{1,4})\)/gu, "");
  s = s.replace(PAAR, (g, a, b) => (isoVon(b) - isoVon(a) === 864e5 ? `vom ${a} bis ${b}` : g));
  return s.replace(/\s+/gu, " ").replace(/\s+([,.;:])/gu, "$1").replace(/,\s*([.])/gu, "$1").trim();
}
const wannIm = (s) => { const m = new RegExp(`\\b(?:(?:vom|von)\\s+(?:${DAT}|heute|morgen)\\s+bis\\s+(?:zum\\s+)?${DAT}|(?:am|ab|bis|vom)\\s+(?:de[nm]\\s+)?${DAT}|(?:am\\s+|ab\\s+)?(?:heute|morgen|übermorgen|${WT})(?![\\p{L}]))`, "iu").exec(s); return m ? m[0].replace(/^vom\s+(?!.*\bbis\b)/iu, "am ") : ""; };
const uhrIm = (s) => { const m = /\bum\s+\d{1,2}(?:[:.]\d{2})?\s*uhr\b/iu.exec(s); return m ? ` ${m[0]}` : ""; }, wagenIm = (s) => { const m = /\b(?:Kastenwagen|Kleinwagen|Kombi|Bus|Transporter|Sprinter)\s+\d{1,3}\b|(?:\b|\B(?=[äöüÄÖÜ]))[A-ZÄÖÜ]{1,3}-[A-Z]{1,2}\s?\d{1,4}\b/u.exec(s); return m ? m[0] : ""; };
const sp = (...l) => l.filter(Boolean).join(" ");
const MENGE = /^(?:bitte\s+)?((?:\d+|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|ein(?:e|en)?)\s+(?:\p{L}|-)+)/iu;
/** [das Tun am Ende, was der Satz sonst sagt, → der Satz des Hauses]. d : { s, p (eine Person), pp (alle), am, uhr, ort, wagen } */
const ZEILEN = [
  [/\b(?:krank\s?melden|krank\s?schreiben|(?:als\s+)?krank\s+(?:eintragen|melden|erfassen))$/iu, /./u, (d) => d.pp.length && !/\b(?:nicht|gesund)\b/iu.test(d.s) && `Melde ${d.pp.join(" und ")} ${sp(d.am || "heute", "krank")}`],
  [/\b(?:nehmen|entfernen|streichen|austragen|herausnehmen)$/iu, /\b(?:aus\s+de[mr]\s+(?:\p{L}*plan|\p{L}*schicht|einsatz|einteilung))\b/iu, (d) => d.p && d.am && `Nimm ${d.p} ${d.am} aus dem Plan`],
  [/\b(?:ersetzen|austauschen)$/iu, /\bdurch\b/iu, (d) => { const m = /\bdurch\b/iu.exec(d.s), b = d.namen(d.s.slice(m.index)), a = d.namen(d.s.slice(0, m.index)); return a.length === 1 && b.length === 1 && d.am && `Ersetze ${sp(a[0], d.am, d.ort && `in ${d.ort}`)} durch ${b[0]}`; }],
  [/(?:^|\s)(?:übertragen|übergeben)$/iu, /\b(?:schicht|einsatz|dienst)\b.*\b(?:auf|an)\b/iu, (d) => { const m = /\b(?:auf|an)\s+(?!de[rmn]\s+baustelle)/iu.exec(d.s), b = m ? d.namen(d.s.slice(m.index)) : [], a = m ? d.namen(d.s.slice(0, m.index)) : []; return a.length === 1 && b.length === 1 && d.am && `Ersetze ${sp(a[0], d.am, d.ort && `in ${d.ort}`)} durch ${b[0]}`; }],
  [/\b(?:genehmigen|bewilligen|freigeben|bestätigen|zustimmen)$/iu, /\b(?:\p{L}*urlaub\p{L}*|krankmeldung|abwesenheit\p{L}*)\b/iu, (d) => d.p && !/\bnicht\b/iu.test(d.s) && `Genehmige ${/krankmeldung/iu.test(d.s) ? "die Krankmeldung" : "den Urlaub"} von ${sp(d.p, d.am)}`],
  [/\b(?:zuweisen|zuordnen|zuteilen)$/iu, /\b(?:Kastenwagen|Kleinwagen|Kombi|Bus|Transporter|Sprinter)\b/iu, (d) => d.p && d.wagen && `Weise ${d.p} den ${sp(d.wagen, "zu", d.am && d.am.replace(/^am /iu, "ab "))}`],
  [/\b(?:eintragen|anlegen|vereinbaren|buchen|planen)$/iu, /\bwerkstatt-?\s?termin\b/iu, (d) => d.wagen && d.am && `Lege einen Werkstatt-Termin für ${sp(d.wagen, "an", d.am)}${d.uhr}`],
  [/\b(?:anlegen|eintragen|vereinbaren|planen|erstellen|ansetzen)$/iu, /\btermin\s+mit\b/iu, (d) => d.p && d.am && `Lege einen Termin mit ${sp(d.p, d.am)}${d.uhr} an`],
  [/\b(?:anlegen|eintragen|buchen|planen|erfassen)$/iu, /^(?:(?:die|eine)\s+)?(?:schulung|unterweisung|fortbildung)\b/iu, (d) => { const m = /^(?:(?:die|eine)\s+)?(\S+)\s+(.+?)\s+(?:für|von|mit)\s/iu.exec(d.s); return m && d.pp.length && d.am && d.pp.map((p, i) => `${i ? "l" : "L"}ege eine Schulung für ${p} an: ${m[2].replace(/[„“”"«»]/gu, "").trim()}, ${d.am}`).join(". Dann "); }],
  [/\b(?:anlegen|erstellen|eintragen|zuweisen)$/iu, /\baufgabe\b.*[„“"«»].+[“”"«»]/iu, (d) => { const m = /[„“"«»]\s*(.+?)\s*[“”"«»]/u.exec(d.s); return d.p && m && `Weise ${d.p} eine Aufgabe zu: ${m[1]}${d.am ? `, ${d.am.replace(/^am /iu, "bis ")}` : ""}`; }],
  [/\b(?:anlegen|erstellen|eintragen|zuweisen)$/iu, /^(?:(?:die|eine)\s+)?aufgabe\s+(?:für|an)\b/iu, (d) => { const m = /:\s*(.+)$/u.exec(d.roh); return d.p && m && `Weise ${d.p} eine Aufgabe zu: ${m[1]}`; }],
  [/\s(?:zurückbuchen|zurücknehmen)$/iu, /\bvon\b/iu, (d) => { const m = MENGE.exec(d.s); return m && d.ort && !d.pp.length && `Nimm ${m[1].toLowerCase().replace(/\s(\p{L})/u, (g) => g.toUpperCase())} von ${d.ort} zurück`; }],
  [/\bmelden$/iu, /^(?:(?:den|einen)\s+)?(?:schaden|defekt|mangel)\s+(?:an|am)\b/iu, (d) => { const m = /:\s*(.+)$/u.exec(d.roh); return d.wagen && m && `${d.wagen} ist kaputt: ${m[1]}`; }],
  [/\b(?:anlegen|erstellen|eintragen|setzen|einrichten)$/iu, /\berinnerung\s+(?:an|für)\b/iu, (d) => { const m = /\berinnerung\s+(?:an|für)\s+(.+)$/iu.exec(d.s), was = m && txt(m[1].replace(d.am || "\u0000", "").replace(/\s+\p{L}+$/u, "").replace(/\s*,\s*$/u, "")); return !d.p && d.am && was && `Erinnere mich ${d.am} an ${was}`; }],
  [/\b(?:anlegen|aufgeben|auslösen|erstellen)$/iu, /\bbestellung\s+(?:über|von)\s+\d+/iu, (d) => { const m = /\bbestellung\s+(?:über|von)\s+(\d+\s+(?:\p{L}|-)+(?:\s+\([^)]*\))?)/iu.exec(d.s); return m && `Bestell ${m[1]}`; }],
  [/\b(?:ausbuchen|ausgeben)$/iu, /\b(?:auf|für)\s+(?:die\s+baustelle\s+)?/iu, (d) => { const m = MENGE.exec(d.s); return m && d.ort && `Gib ${m[1].toLowerCase().replace(/\s(\p{L})/u, (g) => g.toUpperCase())} für ${d.ort} aus`; }],
  [/\b(?:reservieren|buchen|zuweisen)$/iu, /\b(?:zimmer|bett|unterkunft|schlafplatz)\b/iu, (d) => { const m = /\b((?:Haus|Pension|Wohnung|Hotel)\s+\p{Lu}[\p{L}-]*)/u.exec(d.s); return m && d.p && d.am && `Buche ${m[1]} für ${sp(d.p, d.am.replace(/^(?:am|ab)\s+(?:de[nm]\s+)?/iu, "ab "))}`; }],
  [/(?:\b|\B(?=[äöüÄÖÜ]))(?:senden|schicken|verschicken|schreiben|übermitteln|versenden)$/iu, /^(?:(?:die|eine)\s+)?(?:nachricht|mitteilung)\s+an\b/iu, (d) => { const m = /:\s*(.+)$/u.exec(d.roh); return d.pp.length && m && `Schick ${d.pp.join(" und ")} eine Nachricht: ${m[1]}`; }],
  [/\b(?:senden|schicken|verschicken|versenden)$/iu, /^(?:(?:den|der)\s+)?(?:dienst|einsatz|wochen|schicht)?plan\b/iu, (d) => { const m = /(?:\b|\B(?=[äöüÄÖÜ]))(?:diese|nächste|kommende|übernächste)\s+woche\b|\bKW\s?\d{1,2}\b/iu.exec(d.s); return m && !d.pp.length && !/\bPDF\b/iu.test(d.s) && `Verschick den Dienstplan für ${m[0].replace(/kommende/iu, "nächste")}`; }],
];
const KEIN_AUFTRAG = /\?\s*$|^(?:wer|wen|wem|wie|was|wann|wo|warum|wieso|welche\p{L}*|ob|kann|können|darf|soll|muss|ich|wir|er|sie|es|hat|haben|ist|sind)(?!\p{L})|(?:\b|\B(?=[äöüÄÖÜ]))(?:nicht|kein\p{L}*|übersicht|liste)(?!\p{L})/iu, NOCH_EINS = /(?:en|ern|eln)\s+und\s+.*(?:en|ern|eln)$/iu;
/** → der Satz des Hauses oder `null`. */
export function kanzleiSatz(roh, welt = null) {
  const q = txt(roh).replace(/^(?:bitte\s+)?buch\S*\s+([^:?]+?)\s+zurück[.!]*$/iu, "$1 zurückbuchen").replace(/^bitte\s+/iu, ""); if (q.length < 12 || q.length > 260 || q.startsWith("⇢") || KEIN_AUFTRAG.test(q)) return null; const i = q.search(/:\s/u), kopf = tageGerade(i > 0 ? q.slice(0, i) : q).replace(/[.!\s]+$/u, ""); if (NOCH_EINS.test(kopf)) return null;
  const namen = (s) => genannte(s, maVon(welt)).filter((l) => l.length === 1).map((l) => l[0]), alle = genannte(kopf, maVon(welt)); if (alle.some((l) => l.length !== 1)) return null; const pp = [...new Set(alle.map((l) => l[0]))], orte = orteImSatz(kopf, welt);
  const d = { s: kopf, roh: q, pp, p: pp.length === 1 ? pp[0] : "", am: wannIm(kopf), uhr: uhrIm(kopf), ort: orte.length === 1 ? orte[0] : "", wagen: wagenIm(kopf), namen };
  for (const [tun, was, satz] of ZEILEN) if (tun.test(kopf) && was.test(kopf)) { const r = satz(d); if (r) return r; }
  return null;
}
