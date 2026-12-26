// ============================================================
//  WILY · DER LOHN, WIE MAN SPRICHT (A5, 25.12.2026 ; Clé josan:zwilling_eins_1223 : der Aufrufer liest sie). PUR.
//  Das Examen (Z0) : « arvid brutto november », « azk linus stand jetz ». Es zählt das THEMA des Satzes, nicht seine Form ; der ganze Satz bleibt dahinter, für Namen und Zeit.
//  Ein Auftrag bleibt ein Auftrag. Kein Recht hier : die Frage selbst prüft es. Nur für Lohnbuchhaltung, Geschäftsführung und Administrator ; bei anderen heißen dieselben Worte etwas anderes.
// ============================================================
import { flachSatz, siebenWorte, FRAGE_AUFTRAG } from "./gesprochenSieben1224.js";

const PROFILE = new Set(["lohn", "chefin", "master"]), MONAT = /\b(?:januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|jan|feb|okt|nov|dez|monat|jahr)\b/;
const r = (id, re, x = {}) => ({ id, re, ...x });
/** `vorn` steht vor dem Satz, `rest` dahinter (« #wort » für lohnGenau1224.js) ; `nur` : bloß bei der Lohnbuchhaltung. */
const REGELN = [
  r("lohn-f23", /\bstunden ?(?:liste|ubersicht)\b|\bwie viel stunden wurden gearbeitet\b/, { rest: "#stundenliste" }),
  r("pers-f20", /\bunbezahlt\w*\b/, { wenn: (t) => /\b(?:frei|urlaub|weg)\b/.test(t) }),
  r("lohn-f22", /\bfeiertag\w*\b/, { vorn: "feiertag", wenn: (t) => /\bwer\b.*\b(?:arbeitet|arbeiten|schicht|dienst|eingeplant)\b/.test(t) }),
  r("lohn-f22", /\bsonntag\w*\b/, { vorn: "sonntag", wenn: (t) => /\bwer\b/.test(t) && /\b(?:gearbeitet|arbeitet|geschafft)\b/.test(t) }),
  r("lohn-f25", /\b(?:lohnfortzahlung|entgeltfortzahlung|fortzahlung|krankenkasse|sechs wochen|6 wochen)\b/, { rest: "#fortzahlung", wenn: (t, da) => da.person }),
  r("lohn-f23", /\b(?:nacht|sonntags?|feiertags?|samstags?|uberstunden)?(?:zuschlag\w*|zulagen?)\b/, { rest: "#prozent", wenn: (t, da) => !da.person && /\b(?:prozent\w*|wie viel|wie hoch|was macht|satz|satze|hoehe)\b/.test(t) && (/\bprozent/.test(t) || !/\b(?:zusammen|insgesamt|bekommen|gezahlt|bezahlt|ausgezahlt|kosten|zahlen wir|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember)\b/.test(t)) }),
  r("koo-f7", /\b(?:fahrgeld\w*|fahrtgeld\w*|fahrkostenzuschuss)\b/, { rest: "fahrgeld", exakt: 1 }),
  r("koo-f7", /\b(?:weihnachtsgeld|einmalzahlung\w*|sonderzahlung\w*|bonus|pramie\w*|13 gehalt)\b/, { rest: "einmalzahlung", exakt: 1 }),
  r("lohn-f23", /\b(?:verpflegung\w*|vma|spesen\w*)\b/, { rest: "#vmatage", monat: 1, wenn: (t) => /\btage?n?\b/.test(t) }),
  r("lohn-f26", /\bvorschuss\w*|\bvorschusse\w*/, { rest: "#hoechster", wenn: (t) => /\b(?:hochste\w*|grosste\w*|meisten)\b/.test(t) }),
  r("lohn-f26", /\bvorschuss\w*|\bvorschusse\w*/, { rest: "#alle", wenn: (t) => /\b(?:dieses|dies|letztes) jahr\b|\b20\d\d\b|\b(?:bisher|insgesamt|schon mal|alle)\b/.test(t) && !/\boffen\w*\b|\bwartet\b|\bwarten\b/.test(t) }),
  r("lohn-f8", /\b(?:plusstunden|uberstunden|stunden)\b.*\b(?:mehr als|uber)\b.*\b(?:\d+|hundert|funfzig)\b|\b(?:mehr als|uber) (?:\d+|hundert|funfzig) (?:plusstunden|uberstunden)\b/, { vorn: "konto", wenn: (t, da) => !da.person && /\b(?:plusstunden|uberstunden|azk|konto)\b/.test(t) }),
  r("lohn-f8", /\bazk\b|\b(?:arbeits)?zeitkonto\b|\bstundenkonto\b/, { vorn: "konto", nicht: /\babweich/ }),
  r("lohn-f24", /\b(?:mehr als|uber|weniger als|unter) \d{1,2}\b.*\b(?:stunden|std|h)\b/, { rest: "#ueberstd", wenn: (t, da) => !da.person && /\b(?:wer|jemand|welche)\b/.test(t) && /\b(?:woche|kw)\b/.test(t) }),
  r("lohn-f23", /\bstundens(?:atz|atze|atzen)\b|\bstundenlohn\b|\bstundenlohne\b/, { rest: "#satzgrenze", wenn: (t, da) => !da.person && /\b(?:unter|uber|mehr als|weniger als) \d/.test(t) }),
  r("lohn-f23", /\bstundens(?:atz|atze|atzen)\b|\bstundenlohn\b/, { rest: "#ohnesatz", wenn: (t, da) => !da.person && /\b(?:kein\w*|ohne|fehlt|fehlen)\b/.test(t) && /\b(?:wer|wem|wen|welche\w*|jemand)\b/.test(t) && !/\bschicht/.test(t) && !MONAT.test(t), nicht: /^(?:wer hat kein\w* stundensatz|wem fehlt der stundensatz)$/ }),
  r("lohn-f23", /\bmehr (?:geld|lohn|gehalt|kohle)\b.*\b(?:bekommen|gekriegt|gab)\b|\b(?:lohn|gehalts)?erhohung\w*\b|\b(?:satz|stundensatz|lohn|gehalt)\b.*\berhoht\b/, { rest: "#erhoehung", wenn: (t) => /\b(?:wann|zuletzt|letzte\w*|seit)\b/.test(t) }),
  r("lohn-f17", /\bzulagen?\b/, { vorn: "satz", wenn: (t, da) => da.person }),
  r("lohn-f27", /\b(?:lohn)?abrechnungen\b|\blohnzettel\b/, { rest: "#jahr", wenn: (t, da) => da.person && /\bjahr\b|\balle\b|\b20\d\d\b/.test(t) }),
  r("lohn-f20", /\b(?:lohn|gehalts)?abrechnung\b|\blohnzettel\b/, { wenn: (t, da) => da.person && /\b(?:raus|fertig|verschickt|geschickt|da|erstellt|freigegeben|schon)\b/.test(t), nicht: /\b(?:wie hoch|warum|wieso)\b/ }),
  r("koo-f7", /\bbis wann\b|\bfrist\w*\b|\bstichtag\b|\bspatestens\b/, { rest: "lohnlauf", exakt: 1, wenn: (t) => /\b(?:\w*abrechnung|lohne?|lohnlauf|monat)\b/.test(t) && !/\bdatev\b/.test(t) }),
  r("lohn-f25", /\burlaubstage?n?\b|\bbezahlten? urlaub\b/, { rest: "#urlaubstage", wenn: (t) => /\bbezahlt\w*\b/.test(t) }),
  r("lohn-f24", /\bstunden\b|\bstd\b|\bist zeiten?\b|\barbeitszeit\w*/, { rest: "#geaendert", wenn: (t, da) => da.person && /\bwer hat\b/.test(t) && /\b(?:rumgemacht|geandert|gefummelt|eingetragen|korrigiert|angefasst|dran)\b/.test(t) }),
  r("lohn-f24", /\b(?:gestempelt\w*|geplant\w*|angewesen\w*|ist zeit\w*)\b/, { rest: "#vergleich", wenn: (t, da) => da.person && /\b(?:passen|passt|stimmen|stimmt|vergleich\w*|gegen|zu den|abweich\w*|unterschied\w*)\b/.test(t) }),
  r("lohn-f24", /\bfehl(?:en|t)\b.*\b(?:std|stunden)\b|\b(?:std|stunden)\b.*\bfehl(?:en|t)\b/, { rest: "#vergleich", wenn: (t, da) => da.person }),
  r("lohn-f4", /\b(?:stunden|ist zeiten|std)\b.*\b(?:nicht|noch) (?:nicht )?(?:freigegeben|entschieden|gepruft|erfasst)\b/, { wenn: (t, da) => !da.person }),
  r("lohn-f14", /\b(?:zahlen|zahlt|kosten|kostet|ausgeben)\b.*\b(?:lohn|lohne|lohnen|gehalter|gehaltern)\b|\b(?:lohnsumme|lohnkosten|personalkosten)\b/, { wenn: (t, da) => !da.person && !da.ort && /\b(?:wie viel|wieviel|wie hoch|was|insgesamt|zusammen)\b/.test(t), nicht: /\bbaustelle\w*\b|\bprojekt/ }),
  r("lohn-f14", /\b(?:setzt|setzen)\b.*\bzusammen\b|\baufschlusselung\b|\baufgeschlusselt\b|\bbesteht\b.*\b(?:lohn|gehalt|abrechnung)\b/, { vorn: "netto", wenn: (t, da) => da.person && /\b(?:lohn|gehalt|abrechnung|brutto|netto)\b/.test(t) }),
  r("lohn-f14", /\b(?:brutto|netto|lohn|gehalt|auszahlung|verdienst)\b/, { vorn: "netto", wenn: (t, da) => da.person && t.split(" ").length <= 6, nicht: /\b(?:warum|wieso|weshalb|anders|weniger|mehr|hoher|niedriger|freigegeben|bezahlt|vorschuss|stundenlohn|satz|adresse|konto|fehlt|offen|stimmt|stimmen|passt|richtig|gepruft)\b/ }),
  r("fz-f6", /\bwer hat\b|\bwo steht\b|\bwer fahrt\b/, { wenn: (t, da) => da.fahrzeug && !da.person }),
];
/** « am 20. » ohne Monat : der letzte Tag mit dieser Zahl, heute eingeschlossen (im Lohn fragt man nach dem, was war). */
const tagNah = (n) => { const h = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); let [j, m] = h.split("-").map(Number); if (n > +h.slice(8)) { m -= 1; if (!m) { m = 12; j -= 1; } } return n >= 1 && n <= new Date(Date.UTC(j, m, 0)).getUTCDate() ? `${String(n).padStart(2, "0")}.${String(m).padStart(2, "0")}.${j}` : ""; };
/** Die Pauschale zählt man im laufenden Monat, wenn keiner gesagt ist. */
const monatJetzt = () => new Date().toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", month: "long", year: "numeric" });
/** Der Satz mit seiner Frage davor ; "" : kein Thema des Lohns, oder ein Auftrag. */
export function lohnKurzFrage(text, woerter, drole) {
  const roh = String(text == null ? "" : text); if (!PROFILE.has(drole) || !roh.trim() || roh.startsWith("⇢") || roh.length > 200) return "";
  const w = woerter || {}, klar = siebenWorte(roh, w).replace(/\b(?:am\s+)?(?:ersten|1\.)\s+(?:weihnachts)?feiertag\b/iu, "am Feiertag 25.12.").replace(/\b(?:am\s+)?(?:zweiten|2\.)\s+(?:weihnachts)?feiertag\b/iu, "am Feiertag 26.12.").replace(/\b(am|vom)\s+(\d{1,2})\.(?!\s*(?:\d|jan|feb|mär|apr|mai|jun|jul|aug|sep|okt|nov|dez))/giu, (g, v, n) => tagNah(+n) ? `${v} ${tagNah(+n)}` : g), t = flachSatz(klar).replace(/\bwieviele?\b/g, "wie viel").replace(/\bwie viele\b/g, "wie viel").replace(/^(?:(?:und|also|sag mal|du|hey|hallo|wily|mal|ah|ach|sag mir) )+/, "");
  if (!t || (FRAGE_AUFTRAG.test(t) && !/^(?:zeig|nenn|sag|gib mir (?:mal )?(?:alle|die))\w*\b/.test(t))) return ""; const wort = ` ${t} `, orte = new Set((w.baustellen || []).flatMap((n) => flachSatz(n).split(" ")));
  const person = (w.personen || []).some((n) => { const k = flachSatz(n); return k && (wort.includes(` ${k} `) || wort.includes(` ${k}s `) || k.split(" ").some((z) => z.length > 2 && !orte.has(z) && (wort.includes(` ${z} `) || wort.includes(` ${z}s `)))); }), da = { person, ort: (w.baustellen || []).some((n) => wort.includes(` ${flachSatz(n)} `)) || [...orte].some((z) => z.length > 4 && wort.includes(` ${z} `)), lohn: drole === "lohn", fahrzeug: /\b(?:kleinwagen|kombi|sprinter|transporter|bus|kastenwagen|auto|wagen|fahrzeug|pritsche|caddy|vito)\b(?: \d+)?/.test(t) };
  for (const x of REGELN) if (x.re.test(t) && !(x.nicht && x.nicht.test(t)) && !(x.wenn && !x.wenn(t, da))) return x.exakt ? `⇢${x.id} ${x.rest}` : `⇢${x.id} ${x.vorn ? `${x.vorn} ` : ""}${klar.replace(/[?!.\s]*$/, "")}${x.monat && !MONAT.test(t.replace(/\bmonat\b/g, "")) && !/\bletzten? monat\b/.test(t) ? ` im ${monatJetzt()}` : ""}${x.rest ? ` ${x.rest}` : ""}`;
  return "";
}
