// A4, 25.12.2026 (Ordre du Chef : « Wily doit faire tous les Aufträge ») — DIE TAFEL FÜR STAMMDATEN : Kunde sperren und seine Abrechnung, Adresse der Baustelle, Personalnummer, Name, Notfallkontakt. Gebaut wie auftragTafelHaus1225.js. PUR.
// Eine Nummer, eine Adresse, ein neuer Name stehen im Satz oder fehlen : dann fragt die Karte. Wer das ändern darf, prüft die Karte.
import { txt, klein } from "../handelnBueroHilfe.js";
const W = (l) => new RegExp(`(?:^|[^\\p{L}])(?:${l})(?!\\p{L})`, "iu"), gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const REGEL = [["halbmonatlich", /halbmonat\p{L}*|alle\s+zwei\s+wochen|zweimal\s+im\s+monat/u], ["monatlich", /(?:^|[^\p{L}])monatlich\p{L}*|monatlch|einmal\s+im\s+monat|jeden\s+monat/u], ["wöchentlich", /wöchentlich\p{L}*|jede\s+woche|einmal\s+(?:in\s+der|die)\s+woche/u]];
/** Der Kunde, wie er in den Stammdaten steht ; sonst « Kunde Zwei », wie gesagt. */
function kundeIm(w, welt) {
  const l = ((((welt || {}).data || {}).stammdaten || {}).kunden || []).map((x) => txt(typeof x === "string" ? x : x && (x.name || x.firma))).filter((x) => x.length > 2), k = ` ${w.k} `, da = l.filter((n) => k.includes(klein(n))).sort((a, b) => b.length - a.length)[0]; if (da) return da;
  const m = /\bkunden?\s+(\p{L}+|\d+)/iu.exec(w.s); return m && !/^(?:für|auf|wieder|sperren|entsperren|zu|ab|wird|rechnet|zahlt|ist|hat|bitte|will|neu)$/iu.test(m[1]) ? `Kunde ${gross(m[1])}` : "";
}
/** « Bahnhofstraße 1, 12345 Testdorf » : Straße und Nummer, Postleitzahl, Ort. */
function adresseIm(s) { const m = /((?:Am|An den|Auf dem|Zum|Zur)\s+\p{Lu}[\p{L}.-]*(?:\s+\p{Lu}[\p{L}.-]*)?|\p{L}[\p{L}.-]*(?:straße|strasse|str\.|weg|allee|platz|gasse|ring|damm|ufer|chaussee|hof)|\p{Lu}[\p{L}.-]*)\s+(\d{1,4}\s?[a-z]?)\s*,\s*(\d{5})\s+(\p{L}[\p{L}-]*(?:\s+\p{Lu}[\p{L}-]*)?)/iu.exec(s); return m ? `${gross(m[1])} ${m[2].trim()}, ${m[3]} ${gross(txt(m[4]).replace(/\s+(?:ein|an|ändern|eintragen)$/iu, ""))}` : ""; }
function neuerName(w) {
  if (!w.wer) return ""; const teile = w.wer.split(/\s+/u), vor = teile[0], V = klein(vor), s = w.s.replace(/[\s.!?]+$/u, "").replace(/\s+(?:um|ändern|eintragen|schreiben)$/iu, "").replace(/\s+ändern\s+in\s+/iu, " in ");
  const ganz = [...s.matchAll(new RegExp(`${vor}\\s+(\\p{Lu}[\\p{L}-]+)`, "giu"))].map((m) => m[1]).filter((x) => klein(x) !== klein(teile.at(-1)) && !/^(?:nachname|name|personalnummer|jetzt)$/iu.test(x)); if (ganz.length) return `${vor} ${ganz.at(-1)}`;
  const m = /(?:auf|in|jetzt|zu|sondern|ist|richtig(?:\s+ist)?|heißt|neue[rn]?\s+(?:nach)?name|:)\s*(\p{Lu}[\p{L}-]+)(?:\s+(\p{Lu}[\p{L}-]+))?\s*$/u.exec(s); if (!m) return ""; const n = m[2] && klein(m[1]) === V ? m[2] : m[2] ? "" : m[1]; return n && klein(n) !== V && klein(n) !== klein(teile.at(-1)) ? `${vor} ${n}` : "";
}
function notfall(w) {
  const tel = txt((/(\+?0?\d[\d\s/-]{6,}\d)/u.exec(w.s.replace(/\d{2}\.\d{2}\.\d{4}/gu, " ")) || [])[1]), eigen = w.wer ? klein(w.wer).split(/\s+/u) : [], paar = [...w.s.matchAll(/(\p{Lu}[\p{Ll}-]+)\s+(\p{Lu}[\p{Ll}-]+)/gu)].map((m) => [m[1], m[2]]).find(([a, b]) => klein(a) !== eigen[0] && !/^(?:notfall\p{L}*|kontakt|trag|bei|schwester|mutter|frau|herr|bruder|vater|mann|nummer|neue[rs]?|kannst|bitte)$/iu.test(a) && !/^(?:notfall\p{L}*|kontakt|nummer)$/iu.test(b)), rolle = (/\b(schwester|mutter|frau|ehefrau|bruder|vater|mann|ehemann|partnerin|partner|tochter|sohn|freundin|freund)\b(?:\s+(\p{Lu}\p{Ll}+))?/iu.exec(w.s) || []);
  const name = paar ? paar.join(" ") : rolle[1] ? gross(klein(rolle[1])) + (rolle[2] && !eigen.includes(klein(rolle[2])) && !/^(?:anrufen|notfall\p{L}*)$/iu.test(rolle[2]) ? ` ${rolle[2]}` : "") : ""; return { name, tel, ganz: [name, tel].filter(Boolean).join(", ") };
}
export function dazuStamm(w, welt) {
  const k = kundeIm(w, welt), n = notfall(w), r = REGEL.find(([, re]) => re.test(w.k)), muster = /\b(fwd|fsg|infra\s?go|lnw)\b/iu.exec(w.s);
  return { ...w, kundeStamm: k ? k.replace(/^Kunde\s+/u, "Kunden ") : "", regel: r ? r[0] : muster ? `Muster ${muster[1].toUpperCase()}` : "", adr: adresseIm(w.s), pnr: (/(?:^|[^\d.,/-])(\d{2,8})(?![\d.,/-])/u.exec(w.s.replace(/\d{2}\.\d{2}\.\d{4}/gu, " ")) || [])[1] || "", nameNeu: neuerName(w), notfallNeu: n.ganz };
}
/** « Kannst du bei Alba die Personalnummer … eintragen? » : im Büro ist das eine Bitte, wenn es um Stammdaten geht. */
export const stammBitte = (roh) => { const s = txt(roh), m = /^(?:kannst|könntest|würdest)\s+du\s+(?:bitte\s+|mal\s+)?/iu.exec(s); return m && /personalnummer|notfall|nachname|namen|sperren|entsperren|adresse|monatlich|wöchentlich/iu.test(s) && !/(?:sagen|zeigen)/iu.test(s) ? `Bitte ${s.slice(m[0].length).replace(/[\s?]+$/u, "")}` : s; };
const PNR = "personal-?\\s?(?:nummer|nr\\.?|numer)|pers\\.?-?\\s?nr\\.?";
export const STAMM_TAFEL = Object.freeze([
  ["person_notfall", W("notfall-?\\s?kontakt|notfalkontakt|notfallnummer|im\\s+notfall|notfall|wenn\\s+.*was\\s+ist"), W("notfall-?\\s?kontakt|notfalkontakt|notfallnummer|anrufen|kontakt"), { nie: W("wer|wie|112|verletzt|unfall|blutet"), wenn: (w) => !!w.wer }, "Trag bei {wer} den Notfallkontakt ein: {notfallNeu}", "Trag bei {wer} den Notfallkontakt ein"],
  ["person_pnr", new RegExp(PNR, "iu"), new RegExp(PNR, "iu"), { nie: W("datev|wer|welche|kontonummer"), wenn: (w) => !!w.wer }, "Trag bei {wer} die Personalnummer {pnr} ein", "Trag bei {wer} die Personalnummer ein"],
  ["person_name", W("heißt|heisst|name[ns]?|nachname[ns]?|namensänderung|namens?|benenn|schreibt\\s+sich|geheiratet|umbenennen"), W("jetzt|nun|ab|änder\\p{L}*|falsch|neuer?|in|auf|um|sich|ist|zu|korrigier\\p{L}*|hat"), { nie: W("wer|wie|projekt|kunde\\p{L}*|haus|firma|baustelle|dokument|datei"), wenn: (w) => !!w.wer && !!w.nameNeu }, "{wer} heißt jetzt {nameNeu}"],
  ["baustelle_adresse", W("adress|adrese|adresse|anschrift|baustellenadresse|liegt\\s+in|zufahrt"), W("adress|adresse|anschrift|baustellenadresse|baustelle|zufahrt"), { nie: W("schick\\p{L}*|schreib\\s+(?:dem|den|allen)|kunde\\p{L}*|unterkunft|pension|wohnt|mitarbeiter|fahrern?"), wenn: (w) => !!w.ort && !w.wer && !!w.adr }, "Ändere die Adresse der Baustelle {ort} auf {adr}"],
  ["kunde_sperre", W("sperr\\p{L}*|spern|entsperr\\p{L}*|blockier\\p{L}*|kundensperre|auftragssperre|keine\\s+neuen\\s+aufträge|freigeben|öffnen|zu|nichts?\\s+mehr|nix\\s+mehr|gesperrt"), W("kunden?\\p{L}*|auftraggeber|auftragssperre|sperre|sperren|spern|gesperrt|entsperren?"), { nie: W("projekt|rechnung|ln|leistungsnachweis\\p{L}*|konto|zugang|zimmer|gleis|strecke|anlegen|termin|gehört|zuordnen|nachtrag"), wenn: (w) => !w.wer && !!w.kundeStamm && /sperr|spern|blockier|keine\s+neuen\s+aufträge|mach\s.*\bzu\b|wieder\s+(?:freigeben|öffnen|offen)|(?:nichts?|nix)\s+mehr\s+arbeiten/u.test(w.k) }, "{sperrSatz}"],
  ["kunde_regel", W("monatl\\p{L}*|halbmonatlich\\p{L}*|wöchentlich\\p{L}*|im\\s+monat|jede\\s+woche|muster"), W("kunden?|auftraggeber|abrechnung|rhythmus|abrechnungsregel|leistungsnachweise"), { nie: W("wer|wann|warum|urlaub|lohn|projekt|miete"), wenn: (w) => !w.wer && !!w.kundeStamm && !!w.regel }, "Setz den {kundeStamm} auf {regel}"],
]);
export const sperrSatz = (w) => (!w.kundeStamm ? "" : /entsperr|aufheb|\bauf\s*$|\bheb\b|sperre\s+(?:weg|raus)|\braus\b|wieder\s+(?:freigeben|öffnen|offen)|sperre\s+bei\s.*\braus/u.test(w.k) ? `Entsperr den ${w.kundeStamm}` : `Sperr den ${w.kundeStamm}`);
