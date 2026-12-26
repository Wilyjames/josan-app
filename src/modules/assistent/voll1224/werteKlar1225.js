// ============================================================
//  S5, 25.12.2026 (Auftrag des Chefs : 20 Arten je Auftrag) — WAS GESAGT IST, KOMMT AUF DIE KARTE. Zwei Türen um `unterwegs`, für alle Leser zugleich. PUR.
//   · werteKlar : der TAG und der WAGEN, wie man sie tippt oder in Mundart sagt, werden der Tag und der Wagen, die die Karten lesen :
//     « am 4.1 » → « am 04.01.2027 », « am 29 » → « am 29.12.2026 », « Zeischtig » → « Dienstag », « bus6 » → « Bus 6 ». Der Text nach « : » bleibt, wie er gesagt ist.
//   · tagKommtMit : ein Leser hat den Satz neu geschrieben und den einen gesagten Tag vergessen oder « heute » daraus gemacht : der Tag kommt wieder hinein.
//  Nie wird ein Tag erfunden : ohne Tag im Satz, mit zwei Tagen oder mit einem Zeitraum bleibt alles, wie es ist.
// ============================================================
import { euroGesagt } from "../../../lib/format.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { tagAusgesprochen } from "../../../lib/assistent/tagesFrage1225.js"; import { txt, alsMuster, namensWorte, datumZahlen, tagLesen, TAGWORT, maVon, orteImSatz, orteIm } from "../handelnBueroHilfe.js"; import { zahlwort } from "./klartextWorte.js"; import { tag as planTag } from "./planWorte.js"; import { selbstKorrektur } from "./selbstKorrektur.js"; import { genannte } from "./kartenWache.js";

const MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const zwei = (n) => String(n).padStart(2, "0"), de = (iso) => iso.split("-").reverse().join("."), letzter = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();
const wort = (w) => new RegExp(`(^|[^\\p{L}\\d-])(?:${w})(?![\\p{L}\\d])`, "giu");
/** Der Wochentag in Mundart oder schnell getippt. « Montoge » als Mehrzahl kommt in keinem Auftrag vor. */
const TAGE = [["Montag", "me[nh]+[td][aeiou]gs?|mee?n[dt][aeiou]+gs?|mo[nh]+d[aeo]ch|mo[nh]+t[aeo]ch|m[oöä][nh]+t[eiou]g|m[oöä][nh]+d[aeiou]g|mee?ndaag|moondaach"], ["Dienstag", "zei?ns?ch?ti[gk]|zeischtig|zistig|dien?s?ch?d[aeo]g|dienst[eio]g|dien?schd[aeo]ch|di[ae]nsd[ae]ch|deanstag|daensdaach|eri(?:ch)?tag"], ["Mittwoch", "mi[td]+w[oua]+ch[ae]?|midd?wochn?|mittwocha|middeweche|meddwoch|mikt?woch"], ["Donnerstag", "don+er[sš]?ch?t[aeio][gk]|dun+er[sš]?ch?[td][aeio]+(?:g|ch)|dun+ersdach|dun+erstag|don+erschd[aei](?:g|ch)|pfin[sz]tag|donarstag"], ["Freitag", "fre[iy]d[aeo](?:g|ch)|friedaach|friedag|frie[td][aei]+(?:g|ch)|frei?t[eio]g|fre[iy]ti[gk]|frietag|freit[ao]ch|frittag"], ["Samstag", "sam[sš]ch?[td][aeio]+(?:g|ch)|sam[sš]d[aeo](?:g|ch)|soms[td][aeo]g|sonn?ob[ae]?nd|sunn?abend|sonn?am[td]"], ["Sonntag", "sun+[td][aeio]+(?:g|ch)|son+d[aeo](?:g|ch)|son+t[eio]g"]].map(([z, w]) => [z, wort(w)]);
const HEUTE = [["morgen", "morgn|morjen|morje|morng?|mo(?:rr|a)gn|moign|morche"], ["gestern", "geschtern?|jes?tern|gestan|gestrn|gesdern|gesch?tan"], ["übermorgen", "übermorg[ea]?n?|übermorjen?|iwwermorje?n?|übamorgn|ibermorgn?|uebermorgen"], ["fünf", "fenf|fimf|fempf"], ["heute", "heut|heit|heid|heide|hait|heutte"]].map(([z, w]) => [z, wort(w)]);
/** « für morge », « em Dario morga frei » : « morge » und « morga » nur, wenn kein anderer Tag davor den Morgen meint. */
const MORGE = /(^|[^\p{L}\d-])(?:morge|morga|moing)(?![\p{L}\d])/giu, AM_MORGE = /(?:tag|mittwoch|heute|gestern|am|jeden|früh)\s+$/iu;
const wie = (z, m, v) => v + (/^\p{Lu}/u.test(m.slice(v.length)) || !/^[a-zäöü]/u.test(z) ? z : z);

const EINHEIT = "uhr|h|std|stunden?|min|minuten?|km|kilometer|l|liter|m|meter|kg|€|eur|euro?s?|prozent|%|tage?n?|wochen?|monate?n?|mann|leute|stück|personen|posten|x|mal|jahre?n?|cent|betten?|nächte|schichten?|autos|fahrten|helme?|westen|si|sa|sas|büp";
const MONATE = "jan(?:uar)?|feb(?:ruar)?|märz|maerz|apr(?:il)?|mai|juni?|juli?|aug(?:ust)?|sept?(?:ember)?|okt(?:ober)?|nov(?:ember)?|dez(?:ember)?|jänner|dezembr|dezemba";
/** « 4.1 », « 28.2 », « 9.12.28 » : ein Datum ohne den letzten Punkt. Eine Größe, ein Betrag oder eine Uhrzeit hat ein Wort dahinter oder steht nach « auf », « um », « Größe », « Version ». */
const TM = new RegExp(`(^|[\\s,(])((?:am|ab|bis|zum|vom|von|für|den|der|seit|auf|um|je|à|größe|version|satz|satz:|mit|mal|nr\\.?|nummer|los|bett|zimmer|haus|schein|index|note|lohn|stundensatz)\\s+)?(\\d{1,2})\\.(\\d{1,2})(?:\\.?(20\\d\\d|\\d\\d))?(?![:,]\\d|[\\d.])(?!\\s*(?:${EINHEIT})(?![\\p{L}\\d]))`, "giu"), KEIN_TM = /^(?:um|je|à|größe|version|satz:?|mit|mal|nr\.?|nummer|los|bett|zimmer|haus|schein|index|note|lohn|stundensatz)\s/iu;
/** « am 29 », « den 30. », « bis zum 8. » : ein Tag ohne Monat. */
const NUR_TAG = new RegExp(`(^|[\\s,(])((?:am|ab\\s+(?:dem\\s+)?|bis\\s+(?:zum\\s+)?|zum|vom|seit\\s+(?:dem\\s+)?|für\\s+(?:den\\s+)?|den)\\s*)(\\d{1,2})(\\.)?(?=$|[\\s,;!?)]|\\.$)(?!\\s*(?:bis|-|–|und|/|\\+)\\s*(?:zum\\s+)?\\d)(?!\\s+(?:${EINHEIT}|${MONATE})(?![\\p{L}\\d]))(?!\\s+\\p{Lu}[\\p{L}-]+\\s*:)`, "giu");
/** « montag 22 bis 6 », « dienstag sechs bis 14 » : vor « bis » steht eine Stunde, also ist die Zahl dahinter auch eine (Z0 25.12 : daraus wurde « bis 06.01.2027 » und eine zweite Schicht). */
const UHR_DAVOR = /(?:^|[^\d.])(?:[01]?\d|2[0-4])(?:[:.][0-5]\d)?(?:\s*uhr)?$|(?:^|\s)(?:halb\s+)?(?:eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|achtzehn|zwanzig|zweiundzwanzig|\p{L}+undzwanzig|\p{L}+zehn)(?:\s*uhr)?$/iu;
const RUECK = /(?:^|[^\p{L}])(?:war|gab|waren|hatte|hatten|(?:hat|habe|haben|hab)(?=.*\sge\p{L}+(?:t|en)(?!\p{L}))|gestern|fehlt|fehlen|fehlte|stimmt|stimmen|gearbeitet|gefahren|gemacht|bezahlt|getankt|gekauft|\p{L}*beleg|\p{L}*quittung|tankzettel|rechnung|check-?in|arbeitszeit|stunden|klärung|anwesend|sonderfall|einzahlung|protokoll|nachtrag\p{L}*|abgerechnet|seit)(?![\p{L}])/iu;
/** « is am 17. was passiert », « wer hat sich am 17. krank gemeldet » : geschehen ist es am letzten 17., nicht am nächsten (Z0 25.12). « bis zum 30. krank gemeldet » bleibt vorne. */
const GESCHEHEN = /(?:^|\s)(?:ist?|sind|hat|haben|ham)(?!\p{L})(?=.*\sam\s+\d)(?!.*\s(?:ab|bis)\s).*\s(?:passiert|vorgefallen|losgewesen|ausgefallen|krank\s?gemeldet|gefehlt|gekommen)(?!\p{L})/iu;
const naechst = (t, m, heute) => { const j = Number(heute.slice(0, 4)); return [j - 1, j, j + 1].map((y) => `${y}-${zwei(m)}-${zwei(t)}`).find((x) => x >= berlinTagPlus(heute, -45)); };
/** Der Tag ohne Monat : der nächste ; erzählt der Satz von Getanem, der letzte. */
function ohneMonat(n, heute, zurueck) { const y = Number(heute.slice(0, 4)), m = Number(heute.slice(5, 7)) - 1, l = [-1, 0, 1, 2].map((d) => new Date(Date.UTC(y, m + d, 1))).map((x) => [x.getUTCFullYear(), x.getUTCMonth() + 1]).filter(([a, b]) => n <= letzter(a, b)).map(([a, b]) => `${a}-${zwei(b)}-${zwei(n)}`); return zurueck ? l.filter((x) => x <= heute).at(-1) : l.find((x) => x >= heute); }

const WAGEN = "kastenwagen|kastewag[ae]n?|kleinwagen|kleenwagen|kloiwag[ae]|kombi|bus|transporter|sprinter|caddy|vito|crafter", ZAHL = { eins: 1, oans: 1, zwei: 2, zwee: 2, zwoa: 2, zwo: 2, zwoi: 2, drei: 3, drii: 3, vier: 4, viere: 4, fünf: 5, fümf: 5, fünfe: 5, sechs: 6, sechse: 6, sieben: 7, siebn: 7, sieba: 7, siebene: 7, acht: 8, achte: 8, neun: 9, neune: 9, zehn: 10 };
const ART = [[/^kaste/iu, "Kastenwagen"], [/^kl(?:ei|ee|oi)n?wag/iu, "Kleinwagen"]], WAGEN_ZAHL = new RegExp(`(^|[^\\p{L}\\d-])(${WAGEN})(\\s*)(\\d{1,2}|${Object.keys(ZAHL).join("|")})(?![\\p{L}\\d.,:]\\d|[\\p{L}\\d])(?!\\s*(?:uhr|leute|personen|mann|plätze|sitze|tage|liter|stück)(?!\\p{L}))`, "giu");
const WT = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], LETZTER = new RegExp(`(^|\\s)(?:am\\s+)?(?:letzte[nr]|vergangene[nr]|vorige[nr])\\s+(${WT.join("|")})(?!\\p{L})`, "giu");
/** Steht der Tag schon da, ist « di fahrt » « die Fahrt » und « , do passiert nix » « da passiert nichts » ; « mo di do » und « do 7 uhr » bleiben Tage. */
const HAT_TAG = new RegExp(`(?:^|[^\\p{L}])(?:${WT.join("|")}|\\d{1,2}\\.\\d{1,2})(?!\\p{L})`, "iu"), DO_DA = new RegExp(`((?:${WT.join("|")})(?:\\s+\\p{L}+)?\\s*,?\\s+)do(?=\\s*,|\\s+(?!und|bis|fr|mi|frei|krank|früh|nacht|abend|uhr)\\p{L})`, "giu");
/** « zwee Hunnis » sind 200 Euro, « neunzig Öcken » 90 Euro, « nen Fuffi » 50 Euro. */
const GELD = /(^|[^\p{L}\d])(?:(\d{1,5}|\p{L}{3,20})\s+)?(hunnis?|hunnies|fuffis?|zwannis?|öcken|ocken|mücken|piepen|tacken|kröten|euronen|taler)(?!\p{L})/giu, GELD_WERT = { hunn: 100, fuff: 50, zwan: 20 };
const geldKlar = (s) => s.replace(GELD, (m, v, n, w) => { const mal = GELD_WERT[klein(w).slice(0, 4)] || 1, art = /^(?:einen?|nen|ne|den|die|noch|um|von|mit)$/iu.test(n || ""), z = !n || art ? (mal > 1 ? 1 : null) : /^\d+$/u.test(n) ? Number(n) : zahlwort(n); return z == null ? m : `${v}${n && art && !/^(?:einen?|nen|ne)$/iu.test(n) ? `${n} ` : ""}${euroGesagt(z * mal)}`; });
/** « in der ersten Februarwoche », « die zweite Woche im März » : Montag bis Freitag, am Monatsanfang ab dem Ersten. */
const WOCHE_NR = { erste: 1, ersten: 1, zweite: 2, zweiten: 2, dritte: 3, dritten: 3 }, ERSTE_WOCHE = /(^|\s)(?:(?:in\s+)?(?:der|die)\s+)?(?:(erste|zweite|dritte)n?\s+(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)woche|(erste|zweite|dritte)n?\s+woche\s+(?:im|vom)\s+(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))(?!\p{L})/giu;
/** Vor dem Text einer Nachricht oder Notiz ; ein Zitat bleibt. */
const FRAGT_KW = /\?\s*$|(?:^|\s)(?:wer|wie|was|wann|wo|welche\p{L}*|ist|sind|hat|haben|brauch\p{L}*|gibt|fehlt|fehlen)(?!\p{L})/iu;
const kopfRest = (s) => { const i = s.search(/:\s|["„“»«]/u); return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i)]; };

const FLACH = (x) => klein(x).replace(/ß/gu, "ss").normalize("NFD").replace(/[\u0300-\u036f]/gu, ""), ALLERWELT = /^(?:bahnhof|strecke|bf|bü|gleis\p{L}*|haus|halle|nord|süd|ost|west|mitte|brücke|neu|alt|bau|los|teil|abschnitt|phase|km|kunde\p{L}*|projekt\p{L}*|nacht|tag|schicht\p{L}*|straße|stadt|weg|platz|sperrung|umbau|und|von|der|die|das|bei|am|im|an)$/iu;
/** Höchstens ein Buchstabe zu viel, zu wenig, falsch oder vertauscht. */
function fast(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i += 1; let x = a.length, y = b.length; while (x > i && y > i && a[x - 1] === b[y - 1]) { x -= 1; y -= 1; } return Math.max(x - i, y - i) <= 1 || (x - i === 2 && y - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]); }
/** « Gbf », « im Tunnel » : das Wort, das nur eine Baustelle trägt, wird ihr Name ; « ubungstal », « beispilhausen » : ihr erstes Wort, richtig geschrieben. Zwei mögliche Baustellen : nichts. */
/** « probe heim strecke » : das Diktat trennt den Namen einer Baustelle ; ein Wort des Namens, das nur zerteilt im Satz steht, wird wieder eins (S2 25.12, Z0 b19 : « Probe » wurde zur Person Probst-Probe). */
function ortZusammen(s, orte) {
  const da = new Set((s.toLowerCase().match(/\p{L}+/gu) || [])); let neu = s;
  for (const o of new Set(orte.flatMap((x) => namensWorte(x, /[\s\-/]+/u)).filter((x) => x.length > 6 && !da.has(klein(x))))) neu = neu.replace(new RegExp(`(^|[^\\p{L}])(${[...o].map((c) => c.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("\\s?")})(?!\\p{L})`, "iu"), (m, v, w) => { const t = w.split(/\s+/u); return t.length > 1 && t.length < 4 && t.every((x) => x.length > 2) ? `${v}${o}` : m; });   // auch in drei Teilen : « bei spiel hausen »
  return neu;
}
export function ortKlar(s0, welt) {
  const s = ortZusammen(ortZusammen(s0, orteIm(welt)), maVon(welt).map((m) => txt(m && m.name).split(/\s+/u).slice(1).join(" ")).filter(Boolean));   // Z0 r16 : « sverre morgen tal » fragte nach morgen
  const orte = orteIm(welt); if (!orte.length || orteImSatz(s, welt).length) return s; const w = orte.map((o) => [o, o.split(/[\s\-/]+/u).filter(Boolean)]);
  for (const m of s.matchAll(/\p{L}[\p{L}\d]{2,}/gu)) {
    const k = klein(m[0]), hat = w.filter(([, l]) => l.slice(1).some((x) => klein(x) === k)), davor = s.slice(0, m.index); if (/[\p{L}\d-]$/u.test(davor) || ALLERWELT.test(k) || /^-/u.test(s.slice(m.index + m[0].length))) continue;
    if (hat.length === 1 && !w.some(([o, l]) => o !== hat[0][0] && l.some((x) => klein(x) === k)) && (/^\p{L}?[^aeiouäöü]+$/iu.test(k) || (k.length >= 6 ? /^\s*$|(?:^|\s)(?:im|am|beim|zum|vom|den|dem|der|auto|is|ist|isch|für|fürs|mängel|mangel|abweichungen)\s+$/iu : /(?:^|\s)(?:im|am|beim|zum|vom|den|dem|der|auto)\s+$/iu).test(davor))) return `${davor}${hat[0][0]}${s.slice(m.index + m[0].length)}`;
    const f = FLACH(k), nah = k.length >= 7 ? w.filter(([, l]) => l[0].length >= 7 && fast(f, FLACH(l[0]))) : []; if (nah.length === 1 && klein(nah[0][1][0]) !== k) return `${davor}${nah[0][1][0]}${s.slice(m.index + m[0].length)}`;
  }
  return s;
}
/** Getrennt oder nach Gehör getippt : « don ners tag », « hoch geladen », « leistungs nachweis », « am zwei und zwanzigsten ». Ganze Wörter, nie im Text nach « : ». */
const GETRENNT = [["Montag", "mon tag"], ["Dienstag", "diens tag"], ["Mittwoch", "mitt woch"], ["Donnerstag", "don ?ners ?tag"], ["Samstag", "sams tag"], ["Sonntag", "sonn tag"], ["Leistungsnachweis", "leistungs nach ?weis"], ["Stundennachweis", "stunden nach ?weis"], ["Nachweise", "nach weise"], ["Nachweis", "nach weis"], ["hochgeladen", "hoch geladen"], ["eingeteilt", "ein geteilt"], ["eingeplant", "ein geplant"], ["eingetragen", "ein getragen"], ["abgelaufen", "ab gelaufen"], ["abgelegt", "ab gelegt"], ["ausgegeben", "aus gegeben"], ["krankgemeldet", "krank gemeldet"], ["Baustellen", "bau stellen"], ["Baustelle", "bau stelle"], ["Kraftstoff", "kraft stoff"], ["Zuschläge", "zu schläge"], ["Zuschlag", "zu schlag"], ["Fahrzeuge", "fahr zeuge"], ["Fahrzeug", "fahr zeug"], ["Führerschein", "führer schein"], ["Fahrgemeinschaft", "fahr gemeinschaft"], ["Unterkunft", "unter kunft"], ["Überstunden", "über stunden"], ["Abteilung", "ab teilung"], ["Urlaubstage", "urlaubs tage"], ["Krankmeldung", "krank meldung"], ["Rechnungen", "rech nungen"], ["Rechnung", "rech nung"], ["Mitarbeiter", "mit arbeiter"], ["Werkstatt", "werk statt"], ["Wochenende", "wochen ende"], ["Tankbeleg", "tank beleg"], ["Tankbelege", "tank belege"]].map(([z, w]) => [z, wort(w.replace(/ (?!\?)/gu, "\\s+"))]);
const FREI_TAG = /(^|\s)((?:am|bis|ab|für|nächsten|kommenden|diesen|letzten|jeden)\s+)frei\s+tag(?!\p{L})/giu;
const EINS = { ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 }, ORD = { ersten: 1, zweiten: 2, dritten: 3, vierten: 4, fünften: 5, sechsten: 6, siebten: 7, siebenten: 7, achten: 8, neunten: 9, zehnten: 10, elften: 11, zwölften: 12, dreizehnten: 13, vierzehnten: 14, fünfzehnten: 15, sechzehnten: 16, siebzehnten: 17, achtzehnten: 18, neunzehnten: 19, zwanzigsten: 20, dreißigsten: 30, dreissigsten: 30 };
const ORDNUNG = new RegExp(`(^|\\s)((?:am|ab|bis\\s+zum|zum|vom|seit\\s+dem|für\\s+den|den)\\s+)(?:(${Object.keys(EINS).join("|")})\\s?und\\s?(zwanzigsten|dreißigsten|dreissigsten)|(${Object.keys(ORD).join("|")}))(?=$|[\\s?!.,])(?!\\s+(?!(?:\\p{L}*(?:nuar|bruar|jänner|märz|april|mai|juni|juli|august|tember|tober|vember|zember))(?!\\p{L}))(?:\\p{Lu}|tag|mal|schicht|woche|stock|mann|baustelle|person|quartal|rechnung|mahnung|abschlag))`, "gu");
/** Zwei Wörter, die zusammen das erste Wort einer Baustelle sind : « probe heim », « muster stadt ». */
function ortGanz(s, welt) { const erste = new Map(orteIm(welt).map((o) => o.split(/[\s\-/]+/u)[0]).filter((x) => x && x.length >= 7).map((x) => [FLACH(x), x])); if (!erste.size) return s; let t = s; for (const m of s.matchAll(/(?=(?:^|[^\p{L}\d-])(\p{L}{3,})\s+(\p{L}{3,})(?![\p{L}\d]))/gu)) { const o = erste.get(FLACH(m[1] + m[2])); if (o) t = t.replace(`${m[1]} ${m[2]}`, o); } return t; }
/** Die getrennten Wörter zusammen, die ausgeschriebene Ordnungszahl als Ziffer. */
export function ganzeWoerter(s, welt = null) {
  let t = s; for (const [z, re] of GETRENNT) t = t.replace(re, (m, v) => v + z);
  t = t.replace(FREI_TAG, (m, v, w) => `${v}${w}Freitag`).replace(ORDNUNG, (m, v, w, e, z, o) => `${v}${w}${o ? ORD[o] : (/^zw/u.test(z) ? 20 : 30) + EINS[e]}.`); return welt ? ortGanz(t, welt) : t;
}
const BRIEF = /^(?:bitte\s+)?(?:sag|schreib|schick|teil|informier|richte)\p{L}*(?!\p{L})(?!\s+(?:bei|beim)\s)/iu;   // « Schreib bei Bus 6 die Notiz » ist keine Nachricht
/** Der Satz mit klarem Tag und klarem Wagen ; derselbe Satz, wenn nichts zu klären ist. */
const ZAHLW = "(?:\\d{1,3}|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)", ORDW = "(?:\\d{1,2}\\.?|(?:ers|zwei|drit|vier|fünf|sechs|sieb|ach|neun|zehn|elf|zwölf|(?:drei|vier|fünf|sech|sieb|acht|neun)zehn)ten)", DOCH = "(?:(?:äh|ähm|nein|nee|ne|quatsch|halt|sorry|ach|doch)[ ,]+)*(?:nein|nee|quatsch|sorry)[ ,]+(?:(?:äh|ähm|ich mein(?:e|te)?|doch)[ ,]+)*";
const KORR_ART = new RegExp(`((?:kunden?|kombi|bus|kastenwagen|kleinwagen|kasten wagen|klein wagen|kw|kalenderwoche|projekt|haus))\\s+(${ZAHLW})[ ,]+${DOCH}\\1\\s+(${ZAHLW})(?![\\p{L}\\d])`, "giu"), KORR_NUR = new RegExp(`((?:kombi|bus|kastenwagen|kleinwagen|kasten wagen|klein wagen|projekt))\\s+${ZAHLW}[ ,]+(?:(?:äh|ähm|öh|nein|nee|quatsch|sorry|ach|ich mein(?:e|te)?)[ ,]+)+(${ZAHLW})(?![\\p{L}\\d])`, "giu"), KORR_ORD2 = new RegExp(`(am |zum |vom )${ORDW}[ ,]+(?:äh|ähm|hm|ach)[ ,]+(?:am |zum |vom )(${ORDW})(?= )`, "giu"), KORR_ORD = new RegExp(`(am |zum |vom |den |dem )${ORDW}[ ,]+${DOCH}(?:am |zum |vom |den |dem )?(${ORDW})(?= )`, "giu");
/** « der Bus fünf äh sechs » : nur das Verbesserte, sonst bleibt der Satz (auch für die Wache der Antworten). */
export const verbessert = (s) => s.replace(KORR_ART, (_, a, _n, b) => `${a} ${b}`).replace(KORR_NUR, (_, a, b) => `${a} ${b}`);
/** « in der ersten Januarwoche », « erste Woche im Januar » : die KW 1. « nächste wo » : nächste Woche. */
const KW1 = /(^|\s)(?:(?:in|für)\s+)?(?:(?:der|die)\s+)?ersten?\s+(?:januar\s?woche|woche\s+(?:im|vom)\s+januar)(?!\p{L})/giu;
export function werteKlar(roh, { jetzt = new Date(), welt = null, datum = true } = {}) {   // datum: false in der App des Mitarbeiters : seine Leser kennen « am 30. », nicht « am 30.12.2026 » (Z0 25.12)
  const q = txt(roh); { const f = /^(⇢\S+\s+)(.+)$/u.exec(q); if (f) return f[1] + werteKlar(f[2], { jetzt, welt, datum }); }   // die Frage hinter ihrer Marke wird genauso geklärt
  if (!q || q.length > 400 || q.startsWith("⇢") || /^(?:https?:|\+?\d[\d\s/]+$)/iu.test(q)) return q; const heute = berlinTag(jetzt); let [s, rest] = kopfRest(q); s = ganzeWoerter(s, welt);
  if (FRAGT_KW.test(q) && !/(?:^|\s)(?:urlaub|frei|ferien|krank)(?!\p{L})/iu.test(s)) s = s.replace(KW1, (_, v) => `${v}in KW 1`); s = s.replace(/(^|\s)(nächste[rn]?|letzte[rn]?|diese[rn]?)\s+wo(?=\s+(?!die|der|das|wir|ist)\p{L}|\s*[?.!]*$)/giu, "$1$2 Woche");
  s = s.replace(/(^|[^\p{L}])f\s+s\s+g(?!\p{L})/giu, "$1FSG").replace(/(^|[^\p{L}])f\s+w\s+d(?!\p{L})/giu, "$1FWD").replace(/(^|[^\p{L}])infra\s+go(?!\p{L})/giu, "$1InfraGo");   // Z0 t25 : das Mikrofon buchstabiert die Firma
  if (/\?\s*$|^\s*(?:wer|wie|was|wann|wo|welche\p{L}*|hat|haben|ist|sind|sin)(?!\p{L})/iu.test(q)) s = s.replace(/(^|\s)(am\s+)?mo(?=\s|[?!.,]|$)/giu, (_, v, a) => `${v}${a || (v ? "am " : "")}Montag`);   // « welches auto is mo no frei »
  s = s.replace(KORR_ART, (_, a, _n, b) => `${a} ${b}`).replace(KORR_NUR, (_, a, b) => `${a} ${b}`).replace(KORR_ORD, (_, a, b) => `${a || ""}${b}`).replace(KORR_ORD2, (_, a, b) => `${a}${b}`);   // Z0 25.12 : « Kunde zwei äh nein Kunde drei », « am dritten nein am vierten Januar » : das Zweite gilt
  for (const [z, re] of TAGE) s = s.replace(re, (m, v) => (klein(m.slice(v.length)) === klein(z) ? m : wie(z, m, v)));
  for (const [z, re] of HEUTE) s = s.replace(re, (m, v) => (klein(m.slice(v.length)) === z ? m : v + z)); s = s.replace(MORGE, (m, v, i) => (AM_MORGE.test(s.slice(0, i) + v) ? m : `${v}morgen`));
  s = s.replace(/(kasten|klein)\s+wagen(?=\s+\d)/giu, (_, a) => `${a[0].toUpperCase()}${a.slice(1).toLowerCase()}wagen`).replace(WAGEN_ZAHL, (m, v, a, l, n) => { if (BRIEF.test(q)) return m; const t = ART.find(([re]) => re.test(a)), z = ZAHL[n.toLowerCase()] || n, name = t ? t[1] : a; const neu = `${v}${name[0].toUpperCase()}${name.slice(1).toLowerCase()} ${z}`; return klein(neu) === klein(m) ? m : neu; });
  if (!/\?\s*$|^(?:wer|wie|was|wann|wo|welche\p{L}*|zeig\p{L}*|hat|haben|ist|war)(?!\p{L})/iu.test(q)) s = s.replace(LETZTER, (m, v, w) => { let iso = berlinTagPlus(heute, -1); const d = (WT.indexOf(klein(w)) + 1) % 7; while (new Date(`${iso}T12:00:00Z`).getUTCDay() !== d) iso = berlinTagPlus(iso, -1); return `${v}am ${de(iso)}`; });
  if (HAT_TAG.test(s)) s = s.replace(/(^|[^\p{L}\d])di(?=\s+(?:fahrt\p{L}*|schichten?|listen?|wohnung|rechnung\p{L}*|karten?|baustelle|leute?|stunden|krankmeldung|aufgabe|nachricht|unterkunft|pension|abrechnung)(?!\p{L}))/giu, "$1die").replace(DO_DA, (m, v) => `${v}da`);
  s = s.replace(/(^|[^\p{L}])((?:am|den|der|vom)\s+)?(ersten?|zweiten?|[12]\.)\s+weihnachts(?:feier)?tag(?!\p{L})/giu, (_, v, a, n) => `${v}${a || ""}${de(naechst(/^(?:e|1)/iu.test(n) ? 25 : 26, 12, heute))}`);   // Z0 25.12 : « am zweiten Weihnachtstag » wurde der 2. Januar
  s = s.replace(/(^|[^\p{L}])((?:am|den|der|vom|zum)\s+)?(ersten?|zweiten?|dritten?|vierten?|[1-4]\.)\s+advent(?:s?sonntag)?(?!\p{L})/giu, (_, v, a, n) => { const w = { e: 1, z: 2, d: 3, v: 4 }[n[0].toLowerCase()] || +n[0], j = Number(heute.slice(0, 4)); let t = `${j}-12-24`; while (new Date(`${t}T12:00:00Z`).getUTCDay()) t = berlinTagPlus(t, -1); return `${v}${a || ""}${de(berlinTagPlus(t, (w - 4) * 7))}`; });   // der vierte Advent ist der letzte Sonntag bis zum 24.12.
  s = s.replace(/(^|[^\p{L}])(?:heilige\s+)?drei\s?könige?(?:stag)?(?!\p{L})/giu, (_, v) => `${v}${de(naechst(6, 1, heute))}`);
  if (/(?:^|\s)(?:ln|\p{L}*nachweis\p{L}*|zettel)(?!\p{L})/iu.test(s) && /(?:^|\s)(?:war|waren|hatten|fiel)(?!\p{L})/iu.test(s) && !/\d{1,2}\.\d{1,2}\./u.test(s)) s = s.replace(new RegExp(`(^|\\s)(?:am\\s+)?(${WT.join("|")})(?!\\p{L})`, "iu"), (m, v, w) => { let iso = berlinTagPlus(heute, -1); const d = (WT.indexOf(klein(w)) + 1) % 7; while (new Date(`${iso}T12:00:00Z`).getUTCDay() !== d) iso = berlinTagPlus(iso, -1); return `${v}am ${de(iso)}`; });   // « am Montag brauchen wir keinen Nachweis, das war nur Begehung »
  if (welt) s = ortKlar(s, welt);
  s = geldKlar(s).replace(/(^|[^\p{L}])(\p{L}{5,9})(?!\p{L})/giu, (m, v, w) => { const k = klein(w), z = MON.includes(k) || k.length < 5 ? null : MON.find((x) => x.length >= 6 && fast(k, x)); return z ? `${v}${z[0].toUpperCase()}${z.slice(1)}` : m; });   // « novemer », « janaur »
  if (/(?:^|\s)(?:urlaub|frei|ferien|krank)(?!\p{L})/iu.test(s)) s = s.replace(ERSTE_WOCHE, (m, v, n1, m1, n2, m2) => { const i = MON.indexOf(klein(m1 || m2)), nr = WOCHE_NR[klein(n1 || n2)]; if (i < 0 || !nr) return m; const erst = naechst(1, i + 1, heute), t = (new Date(`${erst}T12:00:00Z`).getUTCDay() + 6) % 7, mo = berlinTagPlus(erst, (t < 4 ? -t : 7 - t) + 7 * (nr - 1)), von = mo < erst ? erst : mo; return `${v}vom ${de(von)} bis ${de(berlinTagPlus(mo, 4))}`; });
  const zurueck = GESCHEHEN.test(s) || RUECK.test(s) && !(/(?:^|\s)(?:krank|urlaub|frei)(?!\p{L})/iu.test(s) && !/(?:^|\s)war(?:en)?\s.*krank|nachträglich|beleg|stunden/iu.test(s)); if (BRIEF.test(s) || (!datum && !/(?:^|[^\p{L}])(?:\p{L}*urlaub|krank|frei)(?!\p{L})/iu.test(s))) return s + rest;   // der Tag in einer Nachricht bleibt, wie er gesagt ist
  s = tagAusgesprochen(s, jetzt);   // « am neunundzwanzigsten » (S2 25.12)
  s = s.replace(TM, (m, v, vor, t, mo, j) => { if (+t < 1 || +t > 31 || +mo < 1 || +mo > 12 || (vor && KEIN_TM.test(vor)) || (vor && /^auf\s/iu.test(vor) && !/\d{1,2}\.\d{1,2}.*\sauf\s/u.test(s)) || (/^\d\d$/u.test(j || "") && +j < 20)) return m; const iso = j ? `${j.length === 2 ? `20${j}` : j}-${zwei(mo)}-${zwei(t)}` : naechst(+t, +mo, heute); return Number(t) > letzter(+iso.slice(0, 4), +mo) ? m : `${v}${vor || ""}${de(iso)}`; });
  s = s.replace(/(^|[\s,(])(vom|von)\s+(\d{1,2})\.?\s*(bis|-|–)\s*(?:zum\s+)?(\d{1,2})\.(?=$|[\s,;!?)]|\.$)(?!\s+(?:uhr|\p{L}*(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|jan|feb|apr|jun|jul|aug|sep|sept|okt|nov|dez))(?!\p{L}))/giu, (m, v, _w, a, _b, b) => { if (+a < 1 || +a > 31 || +b < 1 || +b > 31) return m; let x = ohneMonat(+a, heute, zurueck), y = ohneMonat(+b, heute, zurueck); if (!x || !y) return m; if (y < x && !zurueck) y = ohneMonat(+b, x, false); if (y < x && zurueck) x = ohneMonat(+a, y, true); return `${v}vom ${de(x)} bis ${de(y)}`; });   // « vom 4. bis 6. »
  s = s.replace(NUR_TAG, (m, v, vor, t, punkt, i) => { const n = Number(t); if (!punkt && /^bis/iu.test(vor) && UHR_DAVOR.test(s.slice(0, i)) && !/(?:^|[^\p{L}])(?:urlaub|krank|frei(?!tag))/iu.test(s)) return m; if (n < 1 || n > 31 || (!punkt && /^(?:für|den|zum)/iu.test(vor) && !/^(?:für\s+den|den)/iu.test(vor)) || (!punkt && /^(?:ab|bis)\s+$/iu.test(vor) && n < 25 && !/tag|urlaub|krank|frei|vertrag|unterkunft|zimmer|wohnung|pension/iu.test(s)) || (!punkt && /(?:uhr|schicht|beginn|anfang|arbeit)/iu.test(s) && n <= 24 && !/^am/iu.test(vor))) return m; const iso = ohneMonat(n, heute, zurueck); return iso ? `${v}${vor}${de(iso)}` : m; });
  return s + rest === q ? q : (s + rest).replace(/(\d{2}\.\d{2}\.\d{4})\.(?=\d)/gu, "$1");
}
function klein(s) { return txt(s).toLowerCase(); }

const DATUM = /(\d{2})\.(\d{2})\.(\d{4})/gu;
/** Alle einzelnen Tage eines Satzes, mit dem Wort davor. */
function tageIn(s, jetzt) {
  const [kopf] = kopfRest(s), re = new RegExp(`(?:^|[\\s,(])((?:am|ab|bis|vor|nach|zum|seit|für|vom|von|den|dem)\\s+(?:zum\\s+|dem\\s+|den\\s+)?)?(${TAGWORT}|gestern|vorgestern)`, "giu"), out = [];
  for (const m of datumZahlen(kopf).matchAll(re)) { const z = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/u.exec(m[2]), iso = z ? `${z[3]}-${zwei(z[2])}-${zwei(z[1])}` : /gestern$/iu.test(m[2]) ? berlinTagPlus(berlinTag(jetzt), /^vor/iu.test(m[2]) ? -2 : -1) : /(?:tag|mittwoch)$/iu.test(m[2]) ? planTag(m[2], jetzt) : tagLesen(m[2], jetzt); if (iso && !(klein(m[2]) === "morgen" && AM_MORGE.test(kopf.slice(0, m.index + 1)))) out.push({ iso, vor: klein(m[1] || ""), wort: m[2] }); } return out;
}
const VIELE = /(?:^|[^\p{L}])(?:woche|kw|bis|täglich|jeden|monat\p{L}*|wochenende|weihnachten|zwischen|statt|anstatt|sondern|nicht\s+(?:am\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag))(?!\p{L})/iu;
/**
 *  `neu` ist der Satz, den ein Leser aus `roh` gemacht hat. Nennt `roh` genau einen Tag und `neu` keinen oder den von heute, den niemand gesagt hat, kommt der gesagte hinein ;
 *  aber nur, wenn die Karte dieselbe bleibt (`karte`). → der Satz mit dem Tag, oder `neu`.
 */
export function tagKommtMit(roh, neu, { jetzt = new Date(), karte = null, welt = null } = {}) {
  const r = selbstKorrektur(txt(roh), welt) || txt(roh), n = txt(neu); if (!n || n.startsWith("⇢") || /\?\s*$/u.test(n) || /\.\s+Dann\s/u.test(n) || !karte) return n; if (VIELE.test(kopfRest(r)[0]) && !/(?:^|\s)bis\s+(?:zum\s+)?\S+$/iu.test(kopfRest(r)[0])) return n;
  const alle = tageIn(r, jetzt), T = [...new Map(alle.map((t) => [t.iso, t])).values()]; if (T.length !== 1) return n; const t = T[0], heute = berlinTag(jetzt), N = tageIn(n, jetzt); if (t.iso === heute) return n; if (!VERGANGEN_OK(r, t, heute)) return n;
  { const im = n.replace(new RegExp(`(^|\\s)im\\s+${MON[+t.iso.slice(5, 7) - 1]}(?:\\s+20\\d\\d)?(?!\\p{L})`, "iu"), `$1am ${de(t.iso)}`); if (im !== n && karte(im) && karte(im) === karte(n)) return im; }   // « Urlaub am 4. Januar » wurde « Urlaub im Januar »
  if (N.some((x) => x.iso === t.iso) || n.includes(de(t.iso)) || new RegExp(`(?:^|[^\\p{L}\\d])${klein(t.wort).replace(/\./gu, "\\.")}(?![\\p{L}\\d])`, "iu").test(n) || /(?:^|\s)(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|kw|woche|bis)(?!\p{L})/iu.test(kopfRest(n)[0])) return n;
  const id = karte(n); if (!id || /^(?:vor|nach)/u.test(t.vor) || (t.iso < heute && !/beleg|zeit|ist|tank|check|stunden|klaerung|praesenz|anwesen|fehlt|schulung|km|sonderfall|durchf|ln/u.test(id))) return n; const vor = /^ab/u.test(t.vor) ? "ab" : /^bis/u.test(t.vor) ? "bis" : /^zum/u.test(t.vor) ? "zum" : "am", tag = de(t.iso); let probe;
  if (N.length === 1 && N[0].iso === heute) probe = [n.replace(DATUM, (m) => (m === de(heute) ? tag : m)).replace(/(^|\s)(?:von\s+|für\s+)?heute(?!\p{L})/iu, `$1am ${tag}`)]; else if (N.length) return n;
  else { const [k, rest] = kopfRest(n), kk = k.replace(/[\s.!]+$/u, ""), e = /^(.*?)(\s+(?:ein|aus|ab|zu|frei|zurück|vor|weg|an|auf|um|mit|raus|heraus))$/iu.exec(kk); probe = [...(e ? [`${e[1]} ${vor} ${tag}${e[2]}${rest}`] : []), `${kk} ${vor} ${tag}${rest}`]; }
  if (/^für/u.test(t.vor)) probe.push(...probe.map((p) => p.replace(` am ${tag}`, ` für den ${tag}`)));
  return probe.find((p) => p !== n && karte(p) === id) || n;
}
/** « letzten Freitag » meint keinen kommenden Tag : dann bleibt der Satz des Lesers. */
function VERGANGEN_OK(r) { return !/(?:^|\s)(?:letzte[nrsm]?|vergangene[nrsm]?|vorige[nrsm]?)\s+(?:woche|monat|\p{L}+tag|mittwoch)/iu.test(r); }

/** « Dario gibt den Kleinwagen 7 ab und bekommt dafür den Kleinwagen 8 », « Elif kriegt anstatt vom Kombi 3 den Kleinwagen 7 » : der alte und der neue Wagen, nie der falsche. → der Satz der Karte, oder null. */
export function wagenStatt(q, leute) {
  const s = kopfRest(txt(q))[0]; if (/\?|(?:^|\s)(?:nicht|woche|kein\p{L}*|tausch\p{L}*|werkstatt|tüv|schaden|fahrt|tour)(?!\p{L})/iu.test(s)) return null; const W = `((?:${WAGEN})\\s+\\d{1,3})(?!\\d)`, alle = [...s.matchAll(new RegExp(W, "giu"))].map((m) => m[1]); if (alle.length !== 2 || leute.length !== 1) return null;
  const V = "(?:(?:vom|von|dem|den|des|der|das|vun|däm|dem)\\s+){0,2}", statt = new RegExp(`(?:^|\\s)(?:an?)?statt\\s+${V}${W}`, "iu").exec(s), ab = new RegExp(`${W}\\s+(?:ab|zurück)(?!\\p{L}).*(?:dafür|und|dann|stattdessen).*${W}`, "iu").exec(s); const alt = statt ? statt[1] : ab ? ab[1] : null; if (!alt) return null;
  const neu = alle.find((x) => klein(x) !== klein(alt)), tag = /(?:^|\s)(?:(?:am|ab|für)\s+)?(\d{2}\.\d{2}\.\d{4}|morgen|übermorgen|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch)(?!\p{L})/iu.exec(s); return !neu ? null : tag ? `Weise ${leute[0]} das Fahrzeug ${neu} zu, am ${tag[1]}`.replace(/am (über)?morgen$/u, (x) => x.slice(3)) : `Gib ${leute[0]} statt dem ${alt} den ${neu}`;
}

const TEIL = /^(.*?)(\s+(?:ein|aus|ab|zu|frei|zurück|vor|weg|an|auf|um|mit|raus|heraus|mitnimmt))$/iu, UNBESTIMMT = /(?:^|\s)(?:eine?[nr]?|aller\s+mitarbeiter|die\s+fahrten)(?=\s|$)/iu;
/** Diese Karten lesen eine Baustelle, und ihr kurzer Satz nennt keine. */
const MIT_ORT = /^(?:fg_|tankbeleg-|scanzu$|machbar|auditprobe$|bedarf$)/u;
const hinein = (n, wort) => { const [k, rest] = kopfRest(n), kk = k.replace(/[\s.!]+$/u, ""), e = TEIL.exec(kk); return [...(e ? [`${e[1]} ${wort}${e[2]}${rest}`] : []), `${kk} ${wort}${rest}`]; };
/** Ein Leser hat « Einbehaltung für Alba » zu « Schlag eine Einbehaltung vor » gekürzt : die eine genannte Person (und bei Fahrten und Belegen die eine Baustelle, dann der Tag) kommt wieder hinein, wenn die Karte dieselbe bleibt. */
export function werteKommenMit(roh, neu, z = {}) {
  let n = txt(neu); const { karte = null, welt = null } = z; if (!karte || !n || n.startsWith("⇢") || /\?\s*$/u.test(n) || /\.\s+Dann\s/u.test(n)) return n; const id = karte(n);
  if (id) {
    if (/(?:^|\s)der\s+woche(?!\p{L})/iu.test(n) && !/kw\s*\d/iu.test(n)) { const k = kopfRest(txt(roh))[0], kw = /(?:^|\s)(?:kw|woche)\s*(\d{1,2})(?!\d)/iu.exec(k), neuW = kw ? `der KW ${kw[1]}` : /(?:nächste|kommende)[nr]?\s+woche/iu.test(k) ? "der nächsten Woche" : null, p = neuW && n.replace(/der\s+woche(?!\p{L})/iu, neuW); if (p && karte(p) === id) n = p; }   // « Fahrten nächste Woche vorbereiten »
    const l = genannte(kopfRest(txt(roh))[0], maVon(welt)); if (l.length === 1 && l[0].length === 1 && UNBESTIMMT.test(n) && !genannte(n, maVon(welt)).length) n = [n.replace(/aller\s+mitarbeiter/iu, `von ${l[0][0]}`), ...hinein(n, `für ${l[0][0]}`), ...hinein(n, `von ${l[0][0]}`)].find((p) => p !== n && karte(p) === id) || n;
    if (MIT_ORT.test(id)) { const O = orteImSatz(kopfRest(txt(roh))[0], welt); if (O.length === 1 && !orteImSatz(n, welt).length) n = hinein(n, `${/^fg_/u.test(id) ? "nach" : "in"} ${O[0]}`).find((p) => karte(p) === id) || n; }
  }
  return tagKommtMit(roh, n, z);
}
/** Hat ein Leser den rohen Satz genommen und einen Tag gefunden, den der geklärte nicht kennt ? Dann gilt der geklärte (« am Montag … das war nur Begehung » ist der letzte Montag). */
export const fremderTag = (klar, satz, jetzt = new Date()) => { const da = new Set(tageIn(klar, jetzt).map((t) => t.iso)); return da.size > 0 && [...txt(satz).split(/:\s/u)[0].matchAll(/(\d{2})\.(\d{2})\.(\d{4})/gu)].some((m) => !da.has(`${m[3]}-${m[2]}-${m[1]}`)); };
