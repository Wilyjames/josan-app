// WILY · WOCHENPLAN, EINSATZ UND BESTÄTIGUNG, WIE MAN SIE SAGT (A1, 25.12.2026 ; Auftrag « Wily macht jeden Auftrag ») — clé `josan:zwilling_eins_1223`, gerufen von unterwegs.js. PUR.
// Person, Ort, Tag, Woche, Uhrzeit und Funktion werden zuerst herausgelesen und durch Zeichen ersetzt (§p §o §t §w §u §f) ; die Regel liest nur noch, was dazwischen steht.
// Heraus kommt der Satz, den eine Karte schon liest, oder eine Rückfrage mit Knöpfen. Karte, Recht, Prüfung und « Ja » bleiben beim Auftrag. Im Zweifel null : der Satz bleibt, wie er war.
import { txt, klein, maVon } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus, anzeigeTag, isoWeek } from "../../../lib/dates.js"; import { tag as tagVon } from "./planWorte.js"; import { planWochen, schichtenDer, namenDort } from "./planOrdres.js"; import { zugehoert } from "./redeWorte1225.js"; import { mitKuerzel } from "./funktionsWorte.js"; import { FUNKTIONS_KATALOG, FRUEHERE_KUERZEL } from "../../../lib/funktionen.js";

const PLAN = /^(?:einsatzleiter|disponent|disposition|chefin|master|verwaltung|projektmanager)$/u;
const WT = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag", MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"];
const ORD = ["ersten", "zweiten", "dritten", "vierten", "fünften", "sechsten", "siebten", "achten", "neunten", "zehnten"], ZAHL = { ein: 1, eine: 1, einen: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, zweiundzwanzig: 22, eins: 1 };
/** « zwei » → 2, « 28 » → 28. */
export const zahlwort = (w) => (/^\d/u.test(w) ? +w : ZAHL[w] || null);
const zwei = (n) => String(n).padStart(2, "0"), iso = (j, m, t) => { const s = `${j}-${zwei(m)}-${zwei(t)}`, d = new Date(`${s}T12:00:00Z`); return Number.isNaN(+d) || d.getUTCDate() !== +t ? null : s; };
/** Tag und Monat ohne Jahr : der nächste, der kommt. */
const naechst = (t, m, heute) => { const j = +heute.slice(0, 4), a = iso(j, m, t); return a && a >= heute ? a : iso(j + 1, m, t); };
const montagDerKw = (kw, heute) => { for (let i = -7; i < 372; i += 7) { const d = berlinTagPlus(heute, i - ((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7)); if (isoWeek(new Date(`${d}T12:00:00Z`)) === +kw && i >= 0) return d; } return null; };
const wt = (d) => (new Date(`${d}T12:00:00Z`).getUTCDay() + 6) % 7;
const kwVon = (d) => isoWeek(new Date(`${d}T12:00:00Z`));

/** Satz → { t, P, O, T, W, U, F } : t trägt an jeder Stelle ein Zeichen, die Listen stehen in der Reihenfolge des Satzes. */
export function zerlegen(roh, { welt, jetzt }) {
  const heute = berlinTag(jetzt), montag = berlinTagPlus(heute, -((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7)), funde = [];
  let s = ` ${mitKuerzel(zugehoert(roh, welt)).toLowerCase().replace(/[„“"»«]/gu, " ")} `.replace(/\s+/gu, " ");
  const nimm = (re, art, wert) => { s = s.replace(re, (...a) => { const x = wert(a); if (x == null || x === false) return a[0]; const l = x.vor != null ? x.l : Array.isArray(x) ? x : [x]; return `${x.vor != null ? x.vor : /^\s/u.test(a[0]) ? " " : ""}${l.map((y) => { funde.push([art, y]); return `§${art}${funde.length - 1}§`; }).join(" bis ")}${/\s$/u.test(a[0]) ? " " : ""}`; }); };
  /** Wie `nimm`, aber die erste Gruppe bleibt stehen (kein « lookbehind » : Safari vor 16.4 lädt die Datei dann nicht). */
  const nach = (re, art, wert) => nimm(re, art, (a) => { const x = wert([a[0], ...a.slice(2)]); return x == null || x === false ? null : { vor: a[1], l: Array.isArray(x) ? x : [x] }; });
  // Namen und Orte zuerst, damit kein Tag und keine Zahl darin gelesen wird
  const leute = maVon(welt).filter((m) => m && txt(m.name)).map((m) => txt(m.name)), rufe = new Map(); for (const n of leute) { const v = klein(n).split(/\s+/u); for (const w of new Set([klein(n), v[0], v.at(-1)])) rufe.set(w, rufe.has(w) && rufe.get(w) !== n ? null : n); }
  for (const [w, n] of [...rufe].sort((a, b) => b[0].length - a[0].length)) if (n && w.length > 2) nimm(new RegExp(`(^|[^\\p{L}§])${w.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?:['’]?s|['’])?(?![\\p{L}])`, "gu"), "p", () => n), s = s.replace(/(\S)(§p\d+§)/gu, "$1 $2");
  const O = orteWorte(welt); for (const [w, o] of O) nimm(new RegExp(`(^|[^\\p{L}§])${w}(?![\\p{L}])`, "gu"), "o", () => o), s = s.replace(/(\S)(§o\d+§)/gu, "$1 $2");
  for (const [w, o] of O) if (w.length > 4 && !w.includes(" ")) s = s.replace(new RegExp(`(^|[^\\p{L}§])${w}(?:s|er|ern|sen)?-?(schicht|leute[n]?|jungs|kolonne|team|baustelle|fall|planungsfall|truppe|bahnübergang|übergang|mannschaft)?(?![\\p{L}])`, "gu"), (_, v, x) => { funde.push(["o", o]); return `${v || ""} §o${funde.length - 1}§ ${x || ""}`; });
  // Wochen
  nimm(/\s(?:kw|kalenderwoche|woche)\s*(\d{1,2})(?!\d|\.)/gu, "w", (a) => montagDerKw(a[1], heute)); nimm(/\s(?:kw|kalenderwoche|woche)\s+(eins|zwei|drei|vier|fünf|sechs)(?!\p{L})/gu, "w", (a) => montagDerKw(ZAHL[a[1]], heute));
  nimm(/\s(?:die\s+|der\s+)?(?:ganze[nr]?\s+)?(?:nächste[rn]?|kommende[rn]?)\s+(?:ganze[nr]?\s+)?woche(?!\p{L})/gu, "w", () => berlinTagPlus(montag, 7)); nimm(/\s(?:die\s+|der\s+)?erste[nr]?\s+januarwoche(?!\p{L})/gu, "w", () => montagDerKw(1, heute)); nimm(/\sdiese[rn]?\s+woche(?!\p{L})/gu, "w", () => montag);
  // Tage
  const zahlTag = (t, m, j) => (j ? iso(+j < 100 ? 2000 + +j : +j, m, t) : naechst(t, m, heute)), nurTag = (t) => { for (let i = 0; i < 40; i += 1) { const d = berlinTagPlus(heute, i); if (+d.slice(8) === +t) return d; } return null; };
  s = s.replace(/(\d{1,2})\s*\.\s*(\d{1,2})\s*\.?\s*[-–]\s*(?=\d{1,2}\.)/gu, "$1.$2. bis ").replace(/(\d{1,2})\.\s*[-–]\s*(?=\d{1,2}\.)/gu, "$1. bis ");
  nimm(new RegExp(`\\s(?:(?:${WT})\\s*,?\\s+(?:den\\s+|dem\\s+)?)?(\\d{1,2})\\.?\\s*(?:bis|und|-)\\s*(?:zum\\s+)?(\\d{1,2})\\.?\\s*(${MON.join("|")})(?:\\s+(20\\d\\d))?(?!\\p{L})`, "gu"), "t", (a) => { const m = MON.indexOf(a[3]) + 1, x = zahlTag(a[1], m, a[4]), y = zahlTag(a[2], m, a[4]); return x && y && x < y ? [x, y] : null; });
  nimm(/\s(\d{1,2})\.\s*(?:bis|und)\s*(?:zum\s+)?(\d{1,2})\.(\d{1,2})\.?(?:\s?(20\d\d))?(?!\d)/gu, "t", (a) => { if (+a[1] > 31 || +a[3] > 12) return null; const x = zahlTag(a[1], a[3], a[4]), y = zahlTag(a[2], a[3], a[4]); return x && y && x < y ? [x, y] : null; });
  nimm(new RegExp(`\\s(?:(?:${WT})\\s*,?\\s+(?:den\\s+|dem\\s+)?)?(\\d{1,2})\\.?\\s*(${MON.join("|")})(?:\\s+(20\\d\\d))?(?!\\p{L})`, "gu"), "t", (a) => (+a[1] ? zahlTag(a[1], MON.indexOf(a[2]) + 1, a[3]) : null));
  nimm(new RegExp(`\\s(?:(?:${WT})\\s*,?\\s+(?:den\\s+|dem\\s+)?)?(\\d{1,2})\\.(\\d{1,2})(?:\\.(20\\d\\d|\\d\\d(?!\\d))?)?(?![\\d:]|\\s*uhr(?!zeit))`, "gu"), "t", (a) => (+a[1] && +a[1] < 32 && +a[2] && +a[2] < 13 ? zahlTag(a[1], a[2], a[3]) : null));
  nimm(new RegExp(`\\s(?:${WT}),?\\s+(?:den|dem)\\s+(${ORD.join("|")})(?:\\s+(${MON.join("|")}))?(?!\\p{L})`, "gu"), "t", (a) => (a[2] ? naechst(ORD.indexOf(a[1]) + 1, MON.indexOf(a[2]) + 1, heute) : nurTag(ORD.indexOf(a[1]) + 1))); nimm(new RegExp(`\\s(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)\\s+(${MON.join("|")})(?!\\p{L})`, "gu"), "t", (a) => naechst(ZAHL[a[1]], MON.indexOf(a[2]) + 1, heute)); nimm(new RegExp(`\\s(${ORD.join("|")}|erste)\\s+(${MON.join("|")})(?!\\p{L})`, "gu"), "t", (a) => naechst(a[1] === "erste" ? 1 : ORD.indexOf(a[1]) + 1, MON.indexOf(a[2]) + 1, heute));
  s = s.replace(new RegExp(`(?:${WT}),?\\s+(?=§t)`, "gu"), ""); nach(/(\s(?:am|vom|zum|den|dem|ab|der|bis|für|statt|wegen)\s+)(\d{1,2})\.(?=[\s,!?]|$)/gu, "t", (a) => (+a[1] && +a[1] < 32 ? nurTag(a[1]) : null)); nach(new RegExp(`(\\sam\\s)(${ORD.slice(0, 6).join("|")})(?=\\s*(?:[,.!?]|$|noch|arbeit|frei|zeit))`, "gu"), "t", (a) => nurTag(ORD.indexOf(a[1]) + 1));
  nimm(/\s(?:silvester|sylvester)(?=\s|[,.!?-]|schicht)/gu, "t", () => naechst(31, 12, heute)); nimm(/\sneujahr(?:stag)?(?!\p{L})/gu, "t", () => naechst(1, 1, heute)); nimm(/\s(?:zweite[nr]?|2\.)\s+(?:weihnachts)?feiertag(?!\p{L})/gu, "t", () => naechst(26, 12, heute)); nimm(/\sdreikönig(?:en|s?tag)?(?!\p{L})/gu, "t", () => naechst(6, 1, heute));
  nimm(new RegExp(`\\s(?:(?:nächsten?|kommenden?|diesen?)\\s+)?(${WT})s?(?=[\\s,.;:!?-]|schicht|plan(?!\\p{L})|$)`, "gu"), "t", (a) => tagVon(a[1], jetzt)); nimm(/\sübermorgen(?!\p{L})/gu, "t", () => berlinTagPlus(heute, 2)); nimm(/\sheute(?!\p{L})/gu, "t", () => heute); nimm(/\smorgen(?![\p{L}])(?!\s*schicht)/gu, "t", () => berlinTagPlus(heute, 1));
  // Uhrzeit, Funktion
  const uhr = (h, m) => (h != null && +h < 25 && +(m || 0) < 60 ? `${zwei(+h % 24)}:${zwei(m || 0)}` : null), zu = (w) => (/^\d/u.test(w) ? +w : ZAHL[w.replace(/e$/u, "")] || ZAHL[w]), Z = "\\d{1,2}|ein(?:s)?|zwei|drei|vier|fünfe?|sechse?|sieben(?:e)?|achte?|neune?|dreizehn|vierzehn|fünfzehn|sechzehn|siebzehn|achtzehn|neunzehn|zwanzig|zweiundzwanzig|zehne?|elfe?|zwölfe?";
  s = s.replace(/\smittag(?=[\s,.!?])/gu, " 12 uhr"); nach(new RegExp(`(\\s(?:ab|bis|um|erst|von|vor|nach|schluss,|auf|beginn|spitze?)\\s+(?:um\\s+)?)(?:halb)\\s+(${Z})(?:\\s*uhr)?(?!\\p{L})`, "gu"), "u", (a) => uhr(zu(a[1]) - 1, 30)); nach(new RegExp(`(\\s(?:ab|bis|um|erst|vor|nach)\\s+(?:um\\s+)?)viertel\\s+(nach|vor)\\s+(${Z})(?!\\p{L})`, "gu"), "u", (a) => (a[1] === "nach" ? uhr(zu(a[2]), 15) : uhr(zu(a[2]) - 1, 45)));
  nach(new RegExp(`(\\s)(?:von\\s+)?(\\d{1,2}|${Z})(?:[:.](\\d\\d))?\\s*(?:uhr\\s*)?(?:bis|-|–)\\s*(\\d{1,2}|${Z})(?:[:.](\\d\\d))?(?:\\s*uhr)?(?=[\\s,.!?]|$)(?!\\s*(?:tage|wochen|leute|mann|std|stunden|min))`, "gu"), "u", (a) => { const x = uhr(zu(a[1]), a[2]); let e = zu(a[3]); if (e <= 9 && zu(a[1]) >= 5 && zu(a[1]) <= 12 && e < zu(a[1]) && !/nacht/u.test(s)) e += 12; const y = uhr(e, a[4]); return x && y ? [x, y] : null; });
  nimm(/\s(\d{1,2})[:.](\d\d)(?:\s*uhr(?!zeit))?(?!\d|\.)/gu, "u", (a) => uhr(a[1], a[2])); nimm(new RegExp(`\\s(${Z})\\s*uhr(?!\\p{L})`, "gu"), "u", (a) => uhr(zu(a[1]))); nach(new RegExp(`(\\s(?:ab|bis|um|erst|schluss,?)\\s+(?:um\\s+)?)(\\d{1,2}(?!\\.\\s*\\S)|${Z.slice(9)})(?=[\\s,.!?]|$)(?!\\s*(?:§|tage?|wochen?|stunden?|leute|mann|min|jahr|monat|posten|si|sa|büp))`, "gu"), "u", (a) => uhr(zu(a[1])));
  const kz = new Map(FUNKTIONS_KATALOG.flatMap((f) => [f.kuerzel, ...(FRUEHERE_KUERZEL[f.code] || [])].filter(Boolean).map((k) => [k.toLowerCase(), f.kuerzel])));   // Sakra = SA, Schaltantragsteller = SAS : das sagt der Katalog des Hauses, nicht diese Datei
  nimm(new RegExp(`\\s(?:als\\s+|zum\\s+|eine[nrm]?\\s+)?(${[...kz.keys()].sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("|")})(?:-?(?:mensch|mann|platz|posten|stelle))?(?=[\\s,.!?:-]|$)`, "gu"), "f", (a) => kz.get(a[1]));
  const L = { p: [], o: [], t: [], w: [], u: [], f: [] }; s = s.replace(/§([a-z])(\d+)§/gu, (_, art, i) => { const y = funde[+i][1], j = L[art].indexOf(y); if (j < 0) L[art].push(y); return `§${art}${j < 0 ? L[art].length : j + 1}`; });
  return { t: s.replace(/\s+([.,!?;:])/gu, "$1").replace(/\s+/gu, " ").trim(), P: L.p, O: L.o, T: L.t, W: L.w, U: L.u, F: L.f, heute };
}
/** Jedes Wort, das einen Ort allein nennt : « testdorf », « gbf », « tunnel » ; dazu der ganze Name. Ein Wort, das zwei Orte tragen (« bahnhof »), zählt nicht. */
function orteWorte(welt) {
  const alle = new Set(); for (const w of planWochen({ welt }) || []) for (const b of w.blocks || []) for (const x of b.titles || []) if (txt(x)) alle.add(txt(x)); for (const x of Object.keys(((((welt || {}).data || {}).stammdaten || {}).baustellenAdr) || {})) if (txt(x)) alle.add(txt(x));
  const m = new Map(), esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"); for (const o of alle) { m.set(esc(klein(o)), o); for (const w of klein(o).split(/[\s,/-]+/u)) if (w.length > 2 && !/^(?:hbf|bahnhof|bf|büp?|strecke|gleis|haus|nord|süd|ost|west|bus|neu|alt|bau|halle|straße|platz|baustelle|\d+)$/u.test(w)) m.set(esc(w), m.has(esc(w)) && m.get(esc(w)) !== o ? null : o); }
  return [...m].filter(([, o]) => o).sort((a, b) => b[0].length - a[0].length);
}

const und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`);
const wort = (...l) => new RegExp(`(?:^|[^a-zäöüß])(?:${l.join("|")})(?![a-zäöüß])`, "u");
/** Dinge anderer Bereiche : dann schweigt der Plan. */
const FREMD = wort("rechnung\\S*", "angebot\\S*", "lohn\\S*", "gehalt\\S*", "vorschuss\\S*", "tank\\S*", "tüv", "hauptuntersuchung", "werkstatt", "führerschein\\S*", "unterkunft\\S*", "zimmer\\S*", "hotel\\S*", "pension\\S*", "wohnung\\S*", "bett(?:en)?", "schulung\\S*", "unterweisung\\S*", "nachweis\\S*", "zertifikat\\S*", "arbeitsvertrag\\S*", "unfall\\S*", "audit\\S*", "mangel", "mängel", "mietvertrag", "leistungsnachweis\\S*", "stundenzettel\\S*", "stunden(?:lohn|satz|konto)", "ist-zeit\\S*", "fahrgemeinschaft\\S*", "mitfahr\\S*", "mitnehmen", "mitnimmt", "abfahrt\\S*", "fahrer\\S*", "kennzeichen", "kilometer\\S*", "reifen\\S*", "schlüssel\\S*", "psa", "helme?", "warnweste\\S*", "handlampe\\S*", "lampe\\S*", "gitter", "bestell\\S*", "liefer\\S*", "material\\S*", "lager\\S*", "beleg\\S*", "euro", "aufgabe\\S*", "mail", "e-mail\\S*", "projekt(?:leiter|nummer|status)\\S*", "budget", "marge", "geburtstag", "probezeit", "kündig\\S*", "pause[n]?", "überstunde\\S*", "zuschl[aä]g\\S*", "bus", "kombi", "kleinwagen", "kastenwagen", "transporter", "auto", "wagen", "fahrzeug\\S*", "büro(?:tag|dienst)?", "termin(?:e|s)?", "besprechung", "protokoll\\S*");
/** Diese Worte gehören immer einem anderen Bereich, egal was sonst im Satz steht. */
export const ANDERSWO = new RegExp(`(?:^|[^a-zäöüß])(?:${["dossier\\S*", "befund\\S*", "maßnahme\\S*", "sofortmaßnah\\S*", "ergebnis", "ursache", "wirksam", "lektion\\S*", "vorfall\\S*", "stammdaten", "\\S*schein", "papierkorb", "login\\S*", "passwort\\S*", "in\\s+der\\s+app", "einzug\\S*", "einziehen", "miet\\S*", "westen?", "baken?", "helme?", "fassung", "version", "original", "blatt", "zettel", "scan", "lebt", "wohnt", "verbrauch\\S*", "aufgebraucht", "[uü]bersetz\\S*", "erste\\s+hilfe", "ein\\s+schreiben", "verlauf", "abfart", "teil", "lager", "haus", "bett\\S*", "zimmer\\S*", "reservier\\S*", "buchung", "klärung\\S*", "klaerung\\S*", "sonderf\\S*", "check-?\\S*", "eingecheckt", "zeitkonto", "zeit\\s+konto", "arbeitszeit", "bürostunden", "\\S*kondition", "gekündigt", "unterwiesen", "\\S*fahrt", "\\S*fahren", "losfahr\\S*", "loss", "hof\\s+rollen", "hinreise", "\\S*tour", "steuer", "lenkrad", "\\S*bus", "autobahn", "abhol\\S*", "holen\\s+ab", "liest", "zug", "gebracht", "mitnimm?t", "gelegenheit", "adresse", "zielort", "mitkomm\\S*", "reist", "täglich", "teglich", "jeden", "jede\\s+woche", "kette", "losgelegt", "geschuftet", "gestern", "abgeliefert", "kopfgeld", "tank\\S*", "lohn", "gemessen", "wetterausfall", "pumpe", "gelöst,", "vorgeschlagen", "gitter", "schilder", "kreuzung", "arbeit\\s+gemacht", "zug"].join("|")})(?![a-zäöüß])`, "u");
const URLAUB = /urlaub|krank|attest|ferien|antrag|vorschuss|resttag|gelbe[rn]?\s+schein|arbeitsunfähig|gesund|fieber|grippe/u;

/** « Joris Auto kaputt, anderer Mann bitte » : der Grund nennt ein Auto, der Auftrag bleibt der Ersatz. */
const SUCHT = /anderer\s+mann|jemand\s+ander|kommt\s+(?:er|sie)\s+nicht/u;
const RAUS = /(?:raus|weg|aus\s+dem\s+plan|trag\S*\s.*\saus|streich\S*|lösch\S*|abgemeldet)(?=\s|[,.]|$)/u, TU = { weg: /(?:^|\s)(?:nimm|nimmst|nehm\S*|hol\S*|streich\S*|gestrichen|lösch\S*|entfern\S*|entfernen|schmeiß\S*|hau\S*|wirf|setz\S*|trag\S*|mach\S*|räum\S*)(?=\s|[,.!?]|$).*(?:^|\s)(?:raus|heraus|rausnehmen|herausnehmen|weg|ab|aus|leer|runter|herunter|streichen|löschen|entfernen|austragen)(?=\s|[,.!?]|$)/u, weg2: /(?:^|\s)(?:streich\S*|lösch\S*|entfern\S*|rausnehmen|herausnehmen|austragen|ausplanen|rausschmeißen|runternehmen|raus|aus\s+(?:dem\s+|der\s+)?(?:plan|einteilung|planung|liste))(?=\s|[,.!?]|$)/u };

/** Ein Auftrag, ein Satz. */
function lesen(roh, { welt = null, kontext = null, jetzt = new Date(), ordre = null } = {}) {
  const drole = kontext && kontext.drole, q = txt(roh).replace(/\s+/gu, " "); if (!drole || q.length < 8 || q.length > 200 || !planWochen({ welt })) return null;
  const z = zerlegen(q, { welt, jetzt }), { P, O, T, W, U, F } = z, t = z.t.replace(/[.!]+$/u, ""), frage = /\?/u.test(q) && !/^(?:du,?\s+)?(?:kannst|könntest|machst|kann\s+man|mach)(?=\s)/u.test(t), h = z.heute; if (P.length > 4) return null;
  const am = (d = T[0]) => `am ${anzeigeTag(d)}`, amO = T.length ? ` am ${anzeigeTag(T[0])}` : "", inO = O.length ? ` in ${O[0]}` : "", alleT = () => (/§t1\s+bis\s+(?:zum\s+)?§t2/u.test(t) && T[1] > T[0] ? `vom ${anzeigeTag(T[0])} bis ${anzeigeTag(T[1])}` : `am ${und(T.map((d) => anzeigeTag(d)))}`);
  if (ANDERSWO.test(t.replace(/(?:obwohl|die)\s.*gestern\s+abge\S*|fall\s+von\s+gestern|wir\s+stellen\s+da\s+gitter|kombi\s+\d/gu, "")) && !SUCHT.test(t) || /(?:^|\s)mich\s/u.test(t)) return null;
  const nicht = wort("nicht", "kein\\S*", "nie").test(t);

  // Wetter : eine Frage, keine Tür
  if (!P.length && /(?:^|\s)(?:wetter\S*|frost|schnee|schneit\S*|regnet|stürmt|sturm|glatteis|regenzeug|regen|grad|kalt)(?=\s|[,.?]|$)/u.test(t) && (frage || /^(?:wie\s|wetter|sag\s+mir\s+das\s+wetter|zeig)|(?:^|[\s,])wie\s+wird\s+(?:das\s+|es\s+)?wetter/u.test(t)) && !/(?:nachricht|bescheid|schreib|§u|absag|fällt)/u.test(t) && !FREMD.test(t.replace(/gitter/u, "")) && !/^wer\s/u.test(t)) return `Wie wird das Wetter ${T.length ? am() : "heute"}${inO}?`;

  if (/(?:^|\s)wie\s+viele?\s|(?:^|\s)(?:zeig|öffne)\S*\s/u.test(t) && !/freie/u.test(t)) return null;
  // Wer ist frei?
  if (!P.length && !O.length && T.length === 1 && !URLAUB.test(t) && !FREMD.test(t) && !/(?:ersatz|einspring|vertret|kunde\s+(?!ruft)|frag\s|frage\s|schreib|anfrage)/u.test(t) && (/^(?:zeig\s+)?(?:die\s+)?(?:freien?|freie\s+leute)(?:\s|$)/u.test(t) || /(?:wer|wen|irgendwen|jemand\S*)(?:\s|,).*(?:nichts\s+hat|nichts\s+haben|nix\s+hat|zum\s+haben|(?:noch\s+)?(?:nicht|nirgends?|nirgendwo)\s+(?:verplant|eingeteilt|eingeplant)|(?:noch\s+)?(?:einteilen|einplanen|verplanen|hinschicken|einsetzen)|noch\s+zum\s+haben|hab\s+ich\s.*noch\s+jemand\S*|fre[i]?$|keine\s+(?:arbeit|schicht))/u.test(t))) return `Wer ist ${am()} frei?`;

  if (/^(?:lohnt|stimmt|kommt|passt|reicht|reichen)\s/u.test(t) && frage) return null;
  // Der letzte Eintrag
  if (!P.length && !O.length && !T.length && !W.length && !FREMD.test(t) && !URLAUB.test(t) && !/baustelle|adresse|kunde/u.test(t)) {
    const letzt = /(?:^|\s)(?:letzte[nrs]?|vorletzte[nrs]?)\s+(?:plan)?(?:eintrag|änderung|schritt|planung|planeintrag|planänderung|eintragung)(?=\s|[,.:]|$)/u, eben = /(?:^|\s)(?:eben|gerade|gerade\s+eben|zuletzt|als\s+letztes|das\s+letzte)(?=\s|[,.]|$)/u, zur = /(?:zurück\S*|rückgängig|raus|weg|lösch\S*|vergiss|vergessen|wieder\s+her|ungeschehen)(?=\s|[,.]|$)/u;
    if (!/^vorletzte|\svorletzte/u.test(t) && ((letzt.test(t) && zur.test(t)) || (eben.test(t) && /(?:eintrag|plan|planung|kalender|eingeplant|eingetragen)/u.test(t) && zur.test(t)) || (/(?:strg|rückgängig)/u.test(t) && /plan(?:ung)?(?=\s|,|$)/u.test(t)) || /stand\s+von\s+vor\s+.*letzten\s+änderung/u.test(t))) return "Mach die letzte Planung rückgängig"; if (/^(?:bitte\s+)?(?:nimm|mach|lösch\S*)\s+den\s+eintrag\s+(?:bitte\s+)?(?:wieder\s+)?(?:zurück|weg|raus|rückgängig)$/u.test(t)) return "Mach die letzte Planung rückgängig";
  }
  // Der Planungsfall
  if (!P.length && !nicht && !frage && O.length < 2 && /(?:^|\s)(?:abschließ\S*|abschlies\S*|schließ\S*|schließen|zu|zumachen|erledigt|hak\S*\s+ab|abhaken|ab|deckel\s+(?:drauf|drop)|fertig)(?=\s|[,.]|$)/u.test(t) && (/planungsfall|offene[nr]?\s+fall/u.test(t) || (O.length === 1 && /(?:^|\s)(?:offene[nr]?\s+)?fall(?=\s|,|$)/u.test(t)) || (O.length === 1 && /(?:planerliste|planung|auf\s+der\s+liste|liste\s+zu)/u.test(t) && /(?:sache|ding|problem|rot)/u.test(t))) && !wort("dann", "danach", "zeig\\S*", "öffne").test(t)) return `Schließ den Planungsfall${O.length ? ` ${O[0]}` : " ab"}`;

  // Die Woche kopieren, füllen, senden ; der Tag kopieren
  const KOP = /(?:kopier\S*|duplizier\S*|übernehm\S*|übernimm|rüberkopier\S*|wiederhol\S*|genauso|noch\s?mal|nochmal|noch\s+einmal|doppelt|spiegelbild|eins\s+zu\s+eins|draufsetzen|dieselbe\s+besetzung|gleich\s+wie|gleiche\s+truppe|rüber|exakt)/u;
  if (!P.length && !frage && (!nicht || /(?:kein\s+name|nicht\s+voll|nichts\s+mehr\s+leer|nichts\s+neues)/u.test(t)) && !FREMD.test(t) && !URLAUB.test(t)) {
    let a = null; const folge = /(?:folgende|folgewoche|(?:auf|für)\s+die\s+(?:über)?nächste|eine\s+woche\s+später)/u.test(t);
    if (O.length === 0 && /^§w1\s+(?:auf|nach|in)\s+§w2$/u.test(t)) a = [W[0], W[1]]; else if (!O.length && (KOP.test(t) || (/(?:^|\s)(?:leg|setz|pack|nimm|mach|übertrag)\S*\s/u.test(t) && W.length === 2))) {
      if (W.length === 2) a = /genauso\s+(?:wie\s+|in\s+)?§w2|wie\s+§w2/u.test(t) && !/in\s+(?:die\s+)?§w2/u.test(t) ? [W[1], W[0]] : [W[0], W[1]]; else if (W.length === 1 && folge && !/^(?:auf|für)/u.test(t)) a = W[0] === berlinTagPlus(h, 7 - ((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7)) && !/§w1.*(?:später|folge)/u.test(t) ? null : [W[0], berlinTagPlus(W[0], 7)];
      else if (T.length === 2 && /(?:die\s+woche|sieben\s+tage)\s+(?:vom|ab)\s/u.test(t) && kwVon(T[0]) !== kwVon(T[1])) a = T;
    }
    if (a && a[0] && a[1]) return `Kopiere die Woche KW ${kwVon(a[0])} nach KW ${kwVon(a[1])}`;
    if (T.length === 2 && !O.length && !W.length && (KOP.test(t) || /plan\s+(?:auch|genauso)\s+(?:für|am)/u.test(t)) && !/(?:§t1\s+bis\s+§t2|\sschicht)/u.test(t)) { const um = /(?:genauso|gleich|genau\s+so|dieselbe\s+besetzung|spiegelbild|nichts\s+neues|exakt)\b.*(?:wie|vom|den)\s+(?:am\s+|der\s+|den\s+)?§t2/u.test(t); return `Dupliziere den ${anzeigeTag(T[um ? 1 : 0])} auf den ${anzeigeTag(T[um ? 0 : 1])}`; }
    const woche = W[0] || (T.length === 2 && /§t1\s+(?:und|bis)\s+(?:dem\s+|zum\s+)?§t2/u.test(t) && kwVon(T[0]) === kwVon(T[1]) ? T[0] : T.length === 1 && /woche\s+ab\s+(?:dem\s+)?§t1/u.test(t) ? T[0] : null);
    if (woche && O.length === 0 && /(?:(?:auf)?füll\S*|besetz\S*|stopf\S*|beleg\S*|verteil\S*|voll(?:\s+machen)?$|(?:^|\s)teil\s.*\sein|jemand\s+steht|voll$)/u.test(t) && /(?:offen\S*|lücke\S*|posten|plätze|leer\S*|unbesetzt\S*|freie[nr]?|löcher|rote\S*|kein\s+name|fehlen\s+noch\s+namen|nicht\s+voll|^§w1\s+auffüllen)/u.test(t)) return `Fülle die offenen Posten der KW ${kwVon(woche)}`;
  }
  if (!P.length && !O.length && !/^wer|^wann|^ist\s|^ob\s/u.test(t) && !URLAUB.test(t) && !/(?:rechnung|kunde|büro|mail|§f|einer\s|aus\s+(?:dem|der)\s+(?:plan|einteilung)|letzt|eingetragen|korrektur|lageplan|sperrplan)/u.test(t) && (/(?:^|\s)(?:(?:ver)?schick\S*|send\S*|versend\S*|verteil\S*|hau\S*\s.*\sraus|raus(?:schicken|senden)?|hau)(?=\s|[,.?]|$)/u.test(t) || /handy|sollen\s.*\sbekommen/u.test(t) || /wissen\s+(?:aber\s+)?noch\s+(?:von\s+)?nichts/u.test(t)) && (/(?:^|\s|§t1\s?)(?:den\s+|der\s+)?(?:wochen|dienst|einsatz|schicht|tages|montags|dienstags|mittwochs|donnerstags|freitags)?-?plan(?=\s|[,.?]|$)/u.test(t) || /(?:^|\s)(?:einteilung|dienste|arbeitszeiten|arbeit\s+zeiten)(?=\s|[,.]|$)/u.test(t) || /wann\s+und\s+wo\s+er/u.test(t))) return W.length ? `Schick den Plan für KW ${kwVon(W[0])} an alle` : T.length ? `Schick den Plan für den ${anzeigeTag(T[0])} an alle` : "Schick den Plan an alle";

  // Alle Freien fragen ; eine Person fragen, ob sie kann
  if (!P.length && !URLAUB.test(t) && !FREMD.test(t.replace(/[a-zäöü]*nachricht/gu, "")) && T.length && !/warum|wieso|bestätig/u.test(t) && (/(?:rundfrage|frag\S*\s+rum|rumfrag\S*|klopf\S*\s.*\san|frag\S*\s+(?:mal\s+)?(?:alle\S*|die\s+freien|jeden|kollegen)|alle\S*\s.*(?:fragen|anschreiben)|(?:nachricht|anfrage)\S*\s.*(?:freien|jedem)|jedem\S*\s.*antwort|(?:^|\s)alle\S*\s.*nachhorchen|frag\s.*bei\s+alle|(?:schreib\S*)\s.*(?:alle|die)\S*\s.*(?:nichts|nix|frei)\S*|anfrage\s.*rum)/u.test(t) || (/(?:^|\s)(?:anfragen?|frag\S*|nachhorchen|nachfragen)(?=\s|[,.?]|$)/u.test(t) && /(?:^|\s)wer\s+(?:mag|kann|will|kommt|kommen|einspringt|\S*\s*arbeiten)/u.test(t)) || (/bescheid|alle\s+leute\s+nachricht/u.test(t) && /(?:ohne\s+einsatz|wer\s+will|arbeiten\s+möglich)/u.test(t))) && !/kunde\s+(?!drei|zwei|eins)/u.test(t.replace(/der\s+kunde\s+will/u, "")) && !O.length) return `Frag alle, wer ${am()} arbeiten kann`;
  if (P.length === 1 && T.length === 1 && !O.length && !URLAUB.test(t) && !FREMD.test(t) && !F.length && !U.length) {
    const FR = /(?:^|\s)(?:frag\S*|anfragen?|anfrage|nachhorchen|horch\S*|klopf\S*|klär(?!ung)\S*|schreib\S*\s.*\san|nachricht|antwort\s+ein|ja\s+oder\s+nein)(?=\s|[,.:?]|$)/u, KANN = /(?:zeit|kann|könnte|arbeiten|verfügbar\S*|einsetzen|verplane|luft|ob\s+(?:das\s+)?(?:geht|passt)|ob$|was\s+für|ob\s+§t1|schaffen|§p1\s*,?\s*§t1$|wegen\s+§t1$)/u;
    if (FR.test(t) && !/bestätig|zugesagt|zusage|ob\s+(?:er|sie|§p1)\s+(?:kommt|da\s+ist)|wo\s|warum/u.test(t) && (KANN.test(t) || (/§t1$/u.test(t) && !/:/u.test(t) && uebrig(t) < 3)) && !/ersatz|einspring|vertret/u.test(t)) return `Frag ${P[0]} nach der Verfügbarkeit ${am()}`;
  }
  // An die Zusage erinnern
  if (P.length === 1 && !FREMD.test(t) && !URLAUB.test(t) && !O.length && /(?:erinner\S*|stups\S*|stupf\S*|schubs\S*|anpiepsen|piep\S*|hak\S*\s.*\snach|nochmal|noch\s+mal|noch\s+einmal|endlich|nachricht)/u.test(t) && /(?:bestätig\S*|zusage|zugesagt|quittier\S*|häkchen|abnicken|ein\s+ok(?:ay)?|kein\s+ok|ok(?:ay)?(?=\s|,|$)|rückmeldung|wegen\s+§t1|vergessen\s+antwort|antwort)/u.test(t) && !/^(?:§p1\s+hat\s+(?!.*nicht)|bestätige)/u.test(t)) return `Erinnere ${P[0]} an die Bestätigung${amO}`;

  if (URLAUB.test(t)) return null;
  // Ersatz : wer springt ein?
  if (/ersatz\s+(?:braucht?\S*|brauchen\s+wir)\s+(?:es\s+)?nicht|kein\S*\s+ersatz/u.test(t)) return P.length === 1 && T.length === 1 && RAUS.test(t) ? `Nimm ${P[0]} ${am()} aus dem Plan` : null;
  const FAELLT = /(?:kann\s+(?:§t1\s+|doch\s+|am\s+§t1\s+)*nicht|nicht\s+(?:kommen|kommt)|kommt\s+(?:am\s+)?(?:§t1\s+)?nicht|fällt\s+(?:am\s+)?(?:§t1\s+)?(?:aus|weg)|wird\s+(?:das\s+)?nichts|verhindert|schafft\s+es\s+.*nicht|packt\s+.*nicht|hängt\s+.*fest|steht\s+plötzlich\s+leer|nicht\s+da|ist\s.*\sraus|nicht\s+möglich)/u, SUCH = /(?:ersatz|(?:such|find)\S*\s+(?:mir\s+)?(?:jemand\S*|wen|neu)|vertret\S*|einspring\S*|springt\s+(?:da\s+)?ein|einspringen|nachrück\S*|rückt\s+nach|(?:wen|jemand\S*|wer)\s+ander(?:es|s|en|er)|ein(?:e|en)?\s+andere[rn]?|anderer\s+mann|nachfolger|ersetzen|jemand\s+anders|lücke\s+(?:muss\s+)?gefüllt|wer\s+(?:passt|taugt|in\s+frage\s+kommt)|platz\s+einnehmen|übernehmen\s+könnte|wer\s+kann\s+machen|machen\s+könnten)/u;
  if (P.length === 1 && !O.length && T.length < 2 && !/urlaub/u.test(t) && SUCH.test(t) && !/(?:baustelle|andere[rn]?\s+(?:tag|ort))/u.test(t) && !/^(?:wer|hat|wie)\s.*vertritt/u.test(t)) return FAELLT.test(t) && T.length ? `${P[0]} kann ${am()} nicht` : `Such Ersatz für ${P[0]}${amO}`;
  if (FREMD.test(t.replace(/(?:in\s+der\s+)?werkstatt|(?:arzt|behörden)?termin/gu, ""))) return null;

  if (P.length === 1 && T.length === 1 && !O.length && !U.length && !frage && /(?:zweite[nr]?\s+(?:§f1|mann|mo|posten|person|leut)|nicht\s+allein|allein\s+nicht|noch\s+(?:ein|eine|einen)\s+(?:posten|mann|helfer|§f1)|noch\s+§f1)/u.test(t)) return `${P[0]} braucht ${am()} noch einen ${F[0] || "Helfer"}`;
  // Zwei Personen : die eine für die andere
  const rr = rausRein(z); if (rr !== undefined) return rr;
  if (P.length === 2 && T.length < 2 && !frage) {
    const A = P[0], B = P[1]; let weg = null, neu = null, m;
    if (/§p1.*(?:durch|gegen)\s+§p2/u.test(t) && /(?:ersetz\S*|tausch\S*|wechsel\S*)/u.test(t)) [weg, neu] = [A, B];
    else if (/§p1\s+(?:wird|soll).*(?:von|durch)\s+§p2\s+ersetzt/u.test(t)) [weg, neu] = [A, B];
    else if (/§p1\s+(?:\S+\s+){0,5}?(?:statt|anstatt|anstelle(?:\s+von)?|für)\s+(?:den\s+|die\s+|dem\s+|der\s+)?§p2|nimm\s.*§p1\s+für\s.*§p2/u.test(t) && /(?:statt|anstatt|anstelle|übernimmt|springt|ein$|macht|komm\S*|geh\S*|arbeitet|arbeit\s|nimm|tausch|steht)/u.test(t)) [weg, neu] = [B, A];
    else if (/§p1\s+(?:macht|übernimmt|kriegt|bekommt)\s.*(?:schicht|dienst|platz|posten)\s+(?:von\s+)?(?:der\s+|dem\s+)?§p2|§p1\s+(?:macht|übernimmt)\s+(?:am\s+)?(?:§t1\s+)?(?:die\s+)?§p2\s+(?:schicht|dienst|platz|posten)/u.test(t)) [weg, neu] = [B, A];
    else if (/§p1\s+(?:platz|posten|schicht|dienst)\s.*(?:bekommt|kriegt|übernimmt|macht)\s+(?:jetzt\s+)?§p2/u.test(t)) [weg, neu] = [A, B];
    else if (/§p1\s*,?\s+(?:nein|nee|ne),?\s+nimm\s.*§p2|§p1.*(?:lieber)\s+§p2/u.test(t) && /stelle|statt|für/u.test(t)) [weg, neu] = [A, B];
    else if ((m = /steht\s+§p([12])\s+da,?\s+wo\s+§p([12])\s+stand/u.exec(t))) [neu, weg] = [P[+m[1] - 1], P[+m[2] - 1]];
    if (weg && neu && !nicht) return `Ersetze ${weg}${amO} durch ${neu}`;
  }
  // Eine oder mehrere Personen aus dem Plan
  const RAUS_ = TU.weg.test(t) || TU.weg2.test(t) || /(?:abgemeldet|muss\s+(?:da\s+)?weg|nirgends\s.*auftauchen|von\s+der\s+\S*liste\s+runter|fliegt\s+aus|soll\s+verschwinden|kein\s+einsatz\s+dastehen|blitzblank|räum\S*\s.*\sweg|alle\s+tage\s+weg|nicht\s+plan|^§t1\s+ohne\s+§p1$|^ohne\s+§p1)/u.test(t), ZURUECK = /(?:zurück\S*|wieder(?:\s*her\S*)?|rückgängig|ungeschehen|undo|doch)(?=\s|[,.]|$)/u, KEIN = /(?:nicht|nichts?)\s+(?:raus|streich|lösch|aus\s+dem\s+plan)/u;
  if (P.length === 1 && T.length < 2 && O.length < 2 && !frage && ((/(?:gelöscht\S*|gestrichen\S*|entfernt\S*|rausgeschmissen|rausgenommen|geflogen|weg\s+war\s+falsch|das\s+löschen)/u.test(t) && ZURUECK.test(t)) || /(?:schicht|einsatz)\S*\s.*(?:zurückhol\S*|wiederherstell\S*|wieder\s+her|zurück(?!legen))|hol\S*\s.*(?:schicht).*(?:wieder|zurück|her)|(?:doch|wieder)\s+(?:drin|rein|reinnehmen)|(?:doch|wieder)\s+(?:wieder\s+)?(?:rein|drin)/u.test(t)) && (T.length || /schicht|einsatz|gelöscht|gestrichen|entfernt/u.test(t)) && !/(?:genauso|dienstag\s+auf)/u.test(t)) return `Hol die Schicht von ${P[0]}${amO} wieder zurück`;
  // Funktion
  if (P.length === 1 && F.length && T.length < 3 && O.length < 2 && !frage && !U.length && !/(?:gehilfe|noch\s+ein|zusätzlich|fehlt|braucht|zweite)/u.test(t)) {
    const neu = F.length === 1 ? F[0] : (() => { const m = /(?:sondern|muss|heißt|wird|jetzt|auf|einen?|also)\s+(?:als\s+|heißen\s+)?§f(\d)/u.exec(t); if (m && /sondern|muss|auf|einen/u.test(m[0])) return F[+m[1] - 1]; if (/§f1\s+(?:ein\s+|eintragen\s+)?(?:statt|anstatt|nicht|und\s+nicht)\s+§f2|§f1,?\s+nicht\s+§f2/u.test(t)) return F[0]; if (/(?:statt|anstatt|von|seinem|aus\s.*)\s+§f1\s.*§f2|nicht\s+(?:nur\s+)?§f1/u.test(t)) return F[1]; return null; })();
    if (neu && (F.length === 2 || /(?:funktion|als\s*§f|auf\s*§f|§f1$|nur\s+§f1|neu|geht|stell|führen|laufen|aus\s+§p1\s+wird|umstell\S*|steht|sein$)/u.test(t)) && !nurNicht(t, F) && !T.length) return /(?:künftig|jetzt?|kann|auch|dauerhaft|immer|ab\s)/u.test(t) || (ordre && ordre(q)) ? null : { kopf: `${P[0]} als ${neu}`, mehr: [], frage: "Nur für einen Tag, oder immer?", chips: tageAb(h).filter((d) => schichtenDer(planWochen({ welt }), { name: P[0] }, d).length).slice(0, 2).map((d) => ({ text: `Am ${tagKurzText(d)}`, frage: `Ändere die Funktion von ${P[0]} am ${anzeigeTag(d)} auf ${neu}` })).concat({ text: "Immer", frage: `Trag bei ${P[0]} die Funktion ${neu} ein` }) };
    if (neu && T.length && uebrig(t) < 6 && !/(?:^|\s)ab\s+(?:dem\s+)?§t1/u.test(t) && (F.length === 2 || /(?:funktion|als\s*§f|auf\s*§f|§f1$|nur\s+§f1|neu|geht|stell|führen|laufen|aus\s+§p1\s+wird|umstell\S*|steht|sein$)/u.test(t)) && !nurNicht(t, F)) return `Ändere die Funktion von ${P[0]}${T.length ? ` ${alleT()}` : ""} auf ${neu}`;
  }
  // Schicht einer Person auf einen anderen Tag
  if (P.length === 1 && T.length === 2 && !O.length && !U.length && !F.length && !frage && !/§t1\s+(?:bis|und)\s+(?:zum\s+)?§t2/u.test(t) && !/kopier|auch/u.test(t)) {
    let vonT = T[0], zuT = T[1];
    if (/statt\s+(?:am\s+)?§t2|§t1\s*,?\s*nicht\s+(?:am\s+)?§t2|jetzt\s+§t1/u.test(t)) [vonT, zuT] = [T[1], T[0]];
    if (zuT < vonT && wt(zuT) > wt(vonT) && !/\d\.|heute|morgen/u.test(q)) zuT = berlinTagPlus(zuT, 7);
    if ((/(?:schicht|dienst|einsatz)/u.test(t) || /(?:verschieb\S*|verleg\S*|leg\S*|schieb\S*|statt|sondern|häng\S*|rüber|umlegen|macht|nicht\s+§t1\s+(?:arbeiten,?)?)/u.test(t)) && !/frei\s|(?:dafür|bekommt|kriegt)/u.test(t) && !RAUS_) return `Verschieb ${P[0]} vom ${anzeigeTag(vonT)} auf den ${anzeigeTag(zuT)}`;
  }
  // Zeit einer Person
  if (P.length === 1 && U.length && T.length < 2 && O.length < 2 && !F.length && !frage && !/(?:kunde|abhol|fahr|treff|anruf|ruf|kontrolle|gespräch|schreib\s+§p1|sag\s+§p1|zeigt)/u.test(t) && !/^(?:arbeite|trag\s+die\s+zeit)/u.test(t)) {
    const n = P[0], w = T.length ? ` ${am()}` : ""; if (U.length === 2 && /statt\s+(?:um\s+)?§u2/u.test(t)) return `${n} kommt${w} erst um ${U[0]} Uhr`;
    if (U.length === 2 || uebrig(t) > 7) return zeitDerPerson(z, q, welt);
    if (U.length === 1 && /(?:bis\s+§u1|(?:muss|geht|haut)\s.*(?:um|ab)\s+§u1.*(?:weg|ab)?|um\s+§u1\s+(?:weg|auf|schluss)|hört\s.*§u1|früher\s+schluss|schluss|feierabend|um\s+§u1\s+\S*termin|geht\s.*§u1|bis\s+§u1)/u.test(t) && !/erst/u.test(t)) return `${n} arbeitet${w} nur bis ${spaet(U[0])} Uhr`;
    if (U.length === 1 && /(?:ab\s+§u1|erst\s.*§u1|erst\s+ab|später\s.*§u1|fängt\s.*§u1|kommt\s.*§u1|steht\s.*§u1)/u.test(t)) return `${n} kommt${w} erst um ${U[0]} Uhr`;
  }
  // Zusage von Hand
  if (P.length === 1 && T.length === 1 && !U.length && !F.length && !frage && !nicht && !/(?:erinner|frag|ob\s|soll\s|muss\s|warte|fehlt|noch\s)/u.test(t) && (/(?:zusage|zugesagt|hat\s+ja\s+gesagt|sagt\s+ja|sagen\s+ja|sein\s+ja|ist\S*\s.*\s?dabei|als\s+bestätigt|ist\s.*\sbestätigt|^bestätige\s|hat\s.*\sja\s+gesagt|haken|macht\s+§t1\s+mit|bestätigt\s+§t1|rückmeldung\s+war\s+positiv|telefon:\s+§t1\s+ok(?:ay)?|kommt\s+§t1,?\s+hat)/u.test(t)) && !/(?:abgesagt|urlaub|tausch|geld|vorschuss|vertrag|gesehen|will\s|wollen)/u.test(t)) return `${P[0]} hat${T.length ? ` für den ${anzeigeTag(T[0])}` : ""} zugesagt`;

  const einOrt = O.length === 1, nurOrt = einOrt && !P.length;
  // Die Person an einen anderen Ort, oder an den Ort
  if (P.length >= 1 && P.length < 4 && !/(?:überflüssig|daheim|zu\s?hause|zu\s+viel|doppelt\s+besetzt|nicht\s+brauchen)/u.test(t) && O.length >= 1 && T.length < 2 && !U.length && !frage && !RAUS_ && !/(?:sag\s|schreib\s+(?!.*plan)|gib\s.*bescheid|war\s|hat\s+gearbeitet|warum)/u.test(t)) {
    const m = /(?:nicht\s+(?:zum\s+|nach\s+|in\s+|am\s+|mehr\s+|mieh\s+)*§o(\d)|statt\s+(?:in\s+|am\s+|zum\s+)?§o(\d))/u.exec(t), altO = m ? O[+(m[1] || m[2]) - 1] : null, ziel = O.length === 1 ? (altO ? null : O[0]) : O.length === 2 && altO ? O.find((x) => x !== altO) : null;
    if (ziel && !(nicht && !altO)) { const wechselt = !!altO || /(?:lieber|versetz\S*|umsetz\S*|umhäng\S*|wechsel\S*\s.*baustelle|sondern|umplan\S*|setz\S*\s.*\sum$|wechselt|rüber|andere[rn]?\s+ort|woanders|zieh\S*|schieb\S*|ab$)/u.test(t); if (T.length + (/(?:versetz|setz|teil|plan)\S*|stelle/u.test(t) ? 1 : 0) && uebrig(t) < 4 && (wechselt || /(?:setz|schick|plan|trag|teil|pack|brauch|nach\s+§o|dazu|hilft|unterstützt|gib\s.*schicht|soll|muss|geht|kommt|arbeitet|übernimmt|eintragen|einteilen|einplanen|^(?:§p\d\s+)+(?:am\s+)?(?:§t1\s+)?(?:zum\s+|nach\s+|in\s+|an\s+den\s+|am\s+)?§o1|fest\s+im\s+plan)/u.test(t))) return `${wechselt ? "Versetze" : "Setz"} ${und(P)}${amO} nach ${ziel}`; }
  }
  if (P.length && T.length && !/woche/u.test(t) && (T.length === 1 || /§t1\s+(?:bis|und)\s+(?:zum\s+|am\s+)?§t2/u.test(t)) && !(P.length > 1 && T.length > 1) && !O.length && !U.length && !frage && RAUS_ && !KEIN.test(t) && !/(?:zu\s+viel|ersatz)/u.test(t) && !(F.length)) return `Nimm ${und(P)} ${alleT()} aus dem Plan`;
  if (P.length === 1 && !T.length && W.length === 1 && !O.length && !frage && (RAUS_ || /(?:kommt\s.*nicht|nicht\s+auftauchen)/u.test(t))) return `Nimm ${P[0]} die ganze KW ${kwVon(W[0])} aus dem Plan`;
  if (P.length === 1 && !O.length && T.length === 1 && /woche\s+ab\s+(?:dem\s+)?§t1/u.test(t) && (RAUS_ || /leer/u.test(t))) return `Nimm ${P[0]} die ganze KW ${kwVon(T[0])} aus dem Plan`;
  if (P.length === 1 && T.length === 1 && O.length === 1 && !frage && RAUS_ && /(?:reichen|langen|genug|zu\s+viel)/u.test(t)) return `Nimm ${P[0]} ${am()} aus dem Plan`;
  // Überzählig
  const reicht = /(?:reichen|langen|genügen|genug|nur\s+noch)\s(?:.*?\s)?(\d|zwei|drei|vier|fünf|sechs|einer)(?=\s|,|$)|(?:^|\s)(\d|zwei|drei|vier|fünf|sechs)\s+(?:leute\s+|mann\s+|posten\s+)?(?:reichen|langen|genügen|genug)/u.exec(t);
  if (nurOrt && T.length === 1 && !frage && !nicht && reicht && !/stunde|uhr/u.test(t)) return `In ${O[0]}${amO} reichen ${ZAHL[reicht[1] || reicht[2]] || reicht[1] || reicht[2]} Leute`;
  const nurN = nurOrt && T.length === 1 && !frage && !nicht && /(?:nur(?:\s+noch)?|bloß|auf)\s+(\d|ein(?:en|er)?|zwei|drei|vier|fünf|sechs)\s+(?:leute|mann|personen)/u.exec(t); if (nurN && !/(?:mehr|dazu|hab|sind\s)/u.test(t)) return `In ${O[0]} ${am()} reichen ${zahlwort(nurN[1])} Leute`;
  if (nurOrt && T.length === 1 && !frage && /(?:überbesetzt|zu\s+viele|einer\s+zu\s+viel|(?:ein|einen)\s+(?:mann\s+)?weniger|ein\s+mann\s+zu\s+viel)/u.test(t)) return `In ${O[0]} ${am()} einer weniger`;
  if (P.length === 1 && T.length === 1 && !U.length && !frage && /(?:zu\s+viel|überflüssig|nicht\s+(?:mehr\s+)?(?:gebraucht|brauchen)|brauchen\s+wir\s.*nicht|brauch\S*\s.*nicht|(?:daheim|zu\s+hause|zuhause)\s*bleib\S*|doppelt\s+besetzt|zu\s+viele)/u.test(t)) return `Nimm ${P[0]} ${am()} aus dem Plan`;

  // ---- nur der Ort --------------------------------------------------------
  if (P.length || !einOrt || frage && !/^(?:kann|könn)/u.test(t)) return null;
  const ort = O[0], T1 = T.length ? ` ${am()}` : "";
  // Laufzeit der Baustelle : ein Ende mit Datum, und das Wort dafür
  if (!F.length && /(?:verlänger\S*|laufzeit|läuft\s+bis|dauert\s+länger|enddatum|ende\s+(?:neu|jetzt|wäre)|hört\s+nicht\s.*auf|länger$|hängt?\s.*(?:dran|bis)|geht\s+(?:noch\s+)?bis|sind\s+dort\s+bis)/u.test(t) && !/schicht|§u|stunde|minute|tag\s/u.test(t)) { const d = laufEnde(z.t, T, h); if (d) return `Verlängere die Baustelle ${ort} bis ${anzeigeTag(d)}`; if (/verlänger|laufzeit/u.test(t) && !/bis\s+\S/u.test(t)) return { kopf: `Bis wann soll die Baustelle ${ort} laufen?`, mehr: [], frage: "Sag mir das neue Ende.", chips: enden(h).map((x) => ({ text: `Bis ${anzeigeTag(x)}`, frage: `Verlängere die Baustelle ${ort} bis ${anzeigeTag(x)}` })) }; return null; }
  if (T.length === 2 && !versatz(t) && !U.length && !F.length && !/§t1\s+(?:und|bis)\s+(?:dem\s+|zum\s+)?§t2/u.test(t)) {
    const um = /(?:§t1\s+(?:statt|anstatt|nicht)\s+(?:am\s+|vom\s+)?§t2|statt,\s*geplant\s+war\s+(?:der\s+)?§t2|wie\s+(?:am\s+)?§t2)/u.test(t), vonT = T[um ? 1 : 0], zu0 = T[um ? 0 : 1], zuT = zu0 < vonT && wt(zu0) > wt(vonT) && !/\d\.|heute|morgen/iu.test(q) ? berlinTagPlus(zu0, 7) : zu0;
    if (/(?:kopier\S*|noch\s?mal|noch\s+auf|auch|genauso|dieselbe\s+besetzung)/u.test(t)) { const wieder = um && vonT > zu0 && !/\d\.|heute|morgen/iu.test(q); return `Kopiere ${ort} vom ${anzeigeTag(wieder ? berlinTagPlus(vonT, -7) : vonT)} auf den ${anzeigeTag(wieder ? zu0 : zuT)}`; }
    if (/(?:verschieb\S*|verleg\S*|leg\S*|schieb\S*|pack\S*|häng\S*|zieh\S*|statt|sondern|auf\s+(?:den\s+)?§t2|jetzt\s+(?:am\s+)?§t2|gehört\s|nicht\s+§t1)/u.test(t)) return `Verschieb die Schicht in ${ort} vom ${anzeigeTag(vonT)} auf den ${anzeigeTag(zuT)}`;
  }
  // Offener Posten weg
  if (T.length === 1 && (F.length === 1 || /(?:posten|platz|stelle|loch)(?=\s|[,.]|$)/u.test(t)) && /(?:^|\s)(?:offene\S*|offen|leer\S*|unbesetzt\S*|freie\S*|ohne\s+namen|keiner|dritten?|vierten?|fünften?|rote\S*|posten\s+raus|niemanden)/u.test(t) && (RAUS_ || /(?:weg|runter|zu$|kann\s+raus|nicht\s+(?:mehr|gefüllt))/u.test(t))) return `Nimm den offenen Posten in ${ort}${T1} raus`;
  // Absage zurück
  if (!T.length && /(?:absag|storn|später|früher|nach\s+hinten|ab$)/u.test(t) && !/§u/u.test(t)) return null;
  if (/(?:absag\S*|storno|abgesagt\S*|abgeblasen|ausgefallen|stornier\S*|gestrichen\S*)(?=\s|,|$)/u.test(t) && /(?:zurück\S*|aufheben|rückgängig|falsch|voreilig|doch|wieder|obwohl|nicht\s+(?:mehr\s+)?abgesagt)/u.test(t) || /(?:reaktivier\S*|wieder\s+aktiv\S*|(?:findet|fällt)\s+(?:am\s+§t1\s+)?doch\s+(?:nicht\s+aus|statt)|§t1\s+doch\s+wieder|kommando\s+zurück)/u.test(t)) return `Nimm die Absage in ${ort}${T1} zurück`;
  if (F.length === 1 && T.length === 1 && /kein\S*\s+(?:zweiten\s+)?§f1\s+mehr|§f1\s+weniger/u.test(t)) return `In ${ort}${T1} einer weniger`;
  if (nicht && !/(?:nicht\s+(?:weiter|an$|mehr\s+weiter)|gar\s+nicht\s+an)/u.test(t)) return null;
  // Absage
  if (/(?:absag\S*|storn\S*|cancel\S*|sag\S*\s.*\sab(?=\s|,|$)|blas\S*\s.*\sab|abgeblasen|abgesagt|abbestellt|fällt\s+(?:am\s+)?(?:§t1\s+)?(?:flach|aus)|ausfallen\s+lassen|rücken\s+gar\s+nicht\s+an|machen\s.*nicht\s+weiter)/u.test(t) && T.length < 2) return `Sag die Schicht in ${ort}${T1} ab`;
  // Alles früher oder später
  const vs = versatz(t); if (vs && T.length === 1 && !U.length) return `${ort}${T1} ${vs[0]} Minuten ${vs[1] > 0 ? "später" : "früher"}`;
  // Nachtschicht, Spätschicht dazu
  if (/(?:nacht|spät|früh)\s?-?schicht|zweite\s+schicht|noch\s+(?:eine\s+)?schicht|(?:^|\s)nachts?(?=\s)|noch\s+abend/u.test(t) && /(?:anleg\S*|leg\S*|dazu|zusätzlich|zweite|noch|auch|neu|darunter|drauf|rein|^nachtschicht)/u.test(t) && T.length < 2 && !/wer\s/u.test(t)) { const art = /nacht/u.test(t) || (U[0] >= "19:00") ? "Nachtschicht" : /spät|abend/u.test(t) || (U[0] >= "13:00") ? "Spätschicht" : /früh/u.test(t) ? "Frühschicht" : "Schicht"; return `Lege für ${ort}${T1 || (W.length ? ` in KW ${kwVon(W[0])}` : "")} eine ${art} an${U.length === 2 ? `, ${U[0]} bis ${U[1]} Uhr` : ""}`; }
  // Posten dazu
  if (F.length === 1 && T.length < 2 && !U.length && /(?:dazu|zusätzlich\S*|noch\s|plus|erhöh\S*|\+\s?1|mehr|extra|anleg\S*|leg\S*|fehlt|braucht|brauch\S*|vierte|stelle\s+auf|platz\s+machen|platz\s+auf|häng)/u.test(t)) { const n = /(?:^|\s)(\d|zwei|drei|vier)\s+§f1/u.exec(t), k = n && !/statt/u.test(t) ? zahlwort(n[1]) : 1; return k > 1 ? `Leg in ${ort}${T1} ${k} ${F[0]} als Posten an` : `Leg in ${ort}${T1} einen Posten ${F[0]} an`; }
  if (!F.length && T.length === 1 && !U.length) { const m = /(?:^|\s)(?:noch\s+)?(\d|ein(?:en|er)?|zwei|drei|vier)\s+(?:mann|leute|person(?:en)?)\s+(?:mehr|dazu|zusätzlich)|noch\s+(\d|ein(?:en|er)?|zwei|drei|vier)\s+(?:mann|leute|person(?:en)?)/u.exec(t); if (m && !/weniger|statt|nacht|spät|früh/u.test(t)) return `In ${ort} brauchen wir${T1} noch ${zahlwort(m[1] || m[2])} ${zahlwort(m[1] || m[2]) === 1 ? "Person" : "Personen"}`; }
  // « zusätzlich nachts, von 21 bis 5 » : eine neue Schicht, nie die alte mit anderer Uhrzeit
  const NEU2 = /(?:nacht|spät)\s?-?schicht|zusätzlich|(?:das\s+)?fehlt\s+(?:noch\s+)?im\s+plan|zweite\s+schicht|noch\s+eine\s+schicht/u.test(t); if (U.length === 2 && !F.length && T.length < 2 && NEU2 && !/(?:änder|statt|verschieb|verleg|korrigier|sondern|jetzt\s)/u.test(t)) return T.length ? `Leg eine neue Schicht in ${ort}${T1} an, ${U[0]} bis ${U[1]} Uhr` : null;
  // Neue Schicht
  if (!F.length && T.length < 2 && /(?:schicht|eintrag\s+im\s+plan|arbeit)/u.test(t) && /(?:neue?\s|anleg\S*|leg\S*\s.*\san|aufmachen|mach\S*\s.*\sauf|noch\s+eine\s+schicht|gearbeitet,?\s+das\s+steht\s+noch)/u.test(t) && !/wieder|zurück/u.test(t) && U.length !== 1) return `Leg eine neue Schicht in ${ort}${T1} an${U.length === 2 ? `, ${U[0]} bis ${U[1]} Uhr` : ""}`;
  const laenger = /(?:länger|kürzer)$/u.test(t) && T.length === 1 && !U.length && versatz(t.replace(/länger$|kürzer$/u, "später")); if (laenger) return `Mach die Schicht in ${ort}${T1} ${laenger[0]} Minuten ${/länger$/u.test(t) ? "länger" : "kürzer"}`;
  // Uhrzeit der ganzen Schicht
  if (U.length && T.length < 2 && !F.length && !/(?:\d|zwei|drei|vier|fünf|sechs)\s+(?:leute|mann|personen)|(?:treff|liefer|kommt\s+der|besuch|begehung)/u.test(t) && /(?:§t1|schicht|zeit|alle|beginn|ende|feierabend|kolonne|truppe)/u.test(t)) { if (U.length === 2) return `Ändere die Uhrzeit in ${ort}${T1} auf ${U[0]} bis ${U[1]} Uhr`; if (/(?:bis\s+§u1|hören\s.*auf|ende\s|feierabend|schluss)/u.test(t)) return `${ort}${T1} bis ${U[0]} Uhr`; if (/(?:ab\s+§u1|beginn\S*|erst\s|antreten|treten|fangen|anfangen|start\S*|los)/u.test(t)) return `${ort}${T1} ab ${U[0]} Uhr`; }
  return null;
}
/** « Bruno arbeitet von 9 bis 15 Uhr », « Setz Bruno auf 9 bis 15 » : Bruno steht an dem Tag im Plan, also ändert sich die Uhrzeit. Steht er nicht dort, bleibt die Frage nach der Baustelle. */
function zeitDerPerson(z, q, welt) {
  const { P, O, T, U, F } = z, t = z.t; if (P.length !== 1 || O.length || T.length !== 1 || U.length !== 2 || F.length || /\?/u.test(q) || /(?:pause|gestern|gearbeitet|krank|urlaub|frei|statt|kunde|fahr|treff|termin|notier|stunden|zeiten\s|ist-?zeit|korrig|schulung|zusätzlich|arbeitszeit|vom\s|neu\S*\s+schicht)/u.test(t) || uebrig(t) > 2 || T[0] < z.heute || (T[0] === z.heute && /^setz/u.test(t))) return null;
  if (!/(?:arbeitet|arbeiten|macht|nur|setz|änder\S*|auf\s+§u1|kommt|geht|hat|ist|mehr\s+nich|§p1\s+(?:am\s+)?§t1\s+(?:von\s+)?§u1)/u.test(t) || (/nicht/u.test(t) && !/mehr\s+nicht/u.test(t))) return null;
  return schichtenDer(planWochen({ welt }), { name: P[0] }, T[0]).length ? `${P[0]} macht ${`am ${anzeigeTag(T[0])}`} ${U[0]} bis ${U[1]} Uhr` : null;
}
/** « Bruno raus, Ida rein » : ersetzen, nie beide herausnehmen und nie nur den einen. undefined : davon ist keine Rede. */
function rausRein({ P, T, O, t }) {
  const f = P.length === 1 && T.length < 2 && !O.length && !/nicht|kein|\?/u.test(t) && /(?:raus|weg)(?:\s*,\s*|\s+und\s+)(?!wieder|jemand|einen?\s|andere)(\p{L}{3,})\s+(?:dafür\s+)?rein(?=\s|,|$)/u.exec(t);   // ein fremder Name verschwindet nicht still
  if (f) return { kopf: `„${gross(f[1])}“ finde ich nicht unter euren Leuten`, mehr: ["Ich habe nichts geändert."], frage: `Soll ich ${P[0]} trotzdem herausnehmen?`, chips: [{ text: `Nur ${P[0].split(" ")[0]} herausnehmen`, frage: `Nimm ${P[0]}${T.length ? ` am ${anzeigeTag(T[0])}` : ""} aus dem Plan` }] };
  const w = P.length === 2 && T.length < 2 && O.length < 2 && !/nicht|kein|\?/u.test(t) && /§p([12])\s+(?:am\s+)?(?:§t1\s+)?(?:raus|weg)(?=\s|,|$).*(?:§p([12])\s+(?:am\s+)?(?:§t1\s+)?(?:rein|hin|dafür)|(?:rein|dafür|hin)\s+§p([12]))(?=\s|,|$)/u.exec(t); if (!w) return undefined;
  const zu = w[2] || w[3]; return w[1] === zu ? null : `Ersetze ${P[+w[1] - 1]}${T.length ? ` am ${anzeigeTag(T[0])}` : ""} durch ${P[+zu - 1]}`;
}
/** « Setz Bruno am Montag als Helfer ein » : er steht an dem Tag schon im Plan, also ändert sich nur die Funktion. */
function funktionDerPerson({ P, O, T, U, F, t }, q, welt) {
  if (P.length !== 1 || O.length || T.length !== 1 || F.length !== 1 || U.length || /[?]/u.test(q) || /nicht|kein|noch|braucht|ersatz|zusätzlich|(?:^|\s)ab\s/u.test(t) || uebrig(t) > 3 || !/(?:^|\s)(?:setz\S*|trag\S*|nimm|plan\S*)\s.*§f1\s+ein(?:planen|tragen|setzen)?(?=\s|[.!]|$)|soll\s.*§f1(?:\s+(?:machen|sein|arbeiten))?[.!\s]*$|^§p1\s+§f1\s+(?:am\s+)?§t1/u.test(t)) return null;
  return schichtenDer(planWochen({ welt }), { name: P[0] }, T[0]).length ? `Ändere die Funktion von ${P[0]} am ${anzeigeTag(T[0])} auf ${F[0]}` : null;
}
/** Aus den Prüfungen von Z0 (25.12.) : was ein älterer Leser falsch oder nur halb nahm. */
function neuZuerst(z, q, o, roh) {
  const { P, O, T, U, F, t } = z, am = T.length ? ` am ${anzeigeTag(T[0])}` : "", frage = /\?/u.test(q);
  // « Lass Musterstadt am Montag ausfallen » : ein Verb, nicht Lasse
  const lass = /^(?:bitte\s+)?lass(?:t|en\s+wir)?\s+(?:die\s+schicht\s+(?:in|am)\s+)?(.+?)\s+(?:ausfallen|sausen|platzen)[.!\s]*$/iu.exec(q); if (lass) { const x = zerlegen(lass[1], { jetzt: new Date(), ...o }); if (x.O.length === 1 && x.T.length < 2 && !x.P.length) return `Sag die Schicht in ${x.O[0]}${x.T.length ? ` am ${anzeigeTag(x.T[0])}` : ""} ab`; }
  // « zum Verantwortlichen vor Ort » : eine Rolle, kein neuer Platz im Plan
  if (P.length === 1 && !frage && /(?:verantwortlich\S*|zuständig\S*|ansprechpartner\S*|kolonnenführer\S*|bauleiter\S*|chef|leitung)(?=\s|[,.]|$)/u.test(t) && /(?:^|\s)(?:mach|ernenn|bestimm|setz|trag|nimm|wird|ist|soll)\S*(?=\s)/u.test(t) && O.length < 2 && (O.length || /vor\s+ort/u.test(t)) && !/(?:kunde|rechnung|sag\s|schreib|frag)/u.test(t)) return { kopf: "Wer vor Ort verantwortlich ist, kann ich noch nicht eintragen", mehr: [`Am Plan von ${P[0]} ist nichts geändert.`], frage: "Was soll ich tun?", chips: [{ text: `${P[0].split(" ")[0]} Bescheid geben`, frage: `Schreib ${P[0]}: Du bist${am}${O.length ? ` in ${O[0]}` : ""} vor Ort verantwortlich.` }] };
  // « Hat Bruno für Mittwoch zugesagt? »
  if (P.length === 1 && T.length === 1 && !O.length && !U.length && /^(?:hat|ob|du,?\s+hat|sag\s+mal,?\s+hat|ist)\s.*(?:zugesagt|bestätigt|zusage|ja\s+gesagt)/u.test(t) && (frage || /^(?:hat|ob)\s/u.test(t)) && !/urlaub|antrag|krank|vorschuss/u.test(t)) return `Hat ${P[0]} den Einsatz${am} bestätigt?`;
  // « Erinner alle, die für Montag noch nicht zugesagt haben »
  if (!P.length && !O.length && T.length === 1 && !frage && /(?:erinner|stups|anpieps|anstups)\S*\s/u.test(t) && /(?:alle|die|jeden|leute)/u.test(t) && /(?:zugesagt|bestätig\S*|zusage|gemeldet|geantwortet)/u.test(t) && !/urlaub|krank|ist-?zeit|stunden/u.test(t)) return { kopf: `Erinnern geht für die ganze Woche, nicht nur für den ${anzeigeTag(T[0])}`, mehr: ["Die Nachricht bekommen nur Leute, die noch nicht zugesagt haben."], frage: `Alle in der KW ${kwVon(T[0])} erinnern?`, chips: [{ text: `KW ${kwVon(T[0])} erinnern`, frage: `Erinnere alle, die noch nicht bestätigt haben, KW ${kwVon(T[0])}.` }, { text: "Wer fehlt noch?", frage: `Wer hat am ${anzeigeTag(T[0])} noch nicht bestätigt?` }] };
  // « frag, ob jemand die Schicht übernimmt » : welche ?
  if (!P.length && !O.length && !T.length && /(?:frag|such|find)\S*\s.*(?:ob\s+)?(?:jemand|wer|einer)\s.*(?:die\s+)?schicht\s+(?:übernimm|übernehm|mach|haben)\S*/u.test(t)) { const weeks = planWochen({ welt: o.welt }), da = (d) => (weeks || []).some((w) => (w.blocks || []).some((b) => (b.titles || []).some((x) => txt(x) && namenDort(weeks, txt(x), d).length))); return { kopf: "Welche Schicht?", mehr: ["Dann frage ich alle, die an dem Tag frei sind."], frage: "An welchem Tag?", chips: tageAb(z.heute).filter(da).slice(0, 4).map((d) => ({ text: tagKurzText(d), frage: `Frag alle, wer am ${anzeigeTag(d)} arbeiten kann` })) }; }
  // « Linus am Mittwoch aus Probeheim raus » : er steht dort
  if (P.length === 1 && O.length === 1 && T.length === 1 && !U.length && !F.length && !frage && !/(?:nicht|kein|nach\s+§o|statt|lieber|sondern|versetz|dafür|rein)/u.test(t) && /(?:aus|von|in)\s+(?:dem\s+)?§o1\s.*(?:raus|weg|runter)|(?:raus|weg)\s+aus\s+§o1/u.test(t)) { const l = schichtenDer(planWochen({ welt: o.welt }) || [], { name: P[0] }, T[0]); if (l.length && l.every((x) => txt(x.ort) === O[0])) return `Nimm ${P[0]}${am} in ${O[0]} aus dem Plan`; }
  // Zwei Dinge zu einer Person : beide stehen da
  if (P.length === 1 && !frage) {
    const zwei = (a, b) => ({ kopf: "Das sind zwei Dinge", mehr: [a, b].map((x) => `${x}.`), frage: "Womit fange ich an?", chips: [a, b].map((x) => ({ text: x.length > 60 ? `${x.slice(0, 57)}…` : x, frage: x })) });
    const m = /^(.*?krank.*?)[,;]?\s+(?:und\s+)?((?:dann\s+|gleich\s+)?(?:such|find|hol|besorg)\S*\s.*ersatz.*)$/iu.exec(q); if (m) { const A = zerlegen(m[1], { jetzt: new Date(), ...o }), B = zerlegen(m[2], { jetzt: new Date(), ...o }), d = B.T[0] || A.T[0] || z.heute, bis = A.T.at(-1) || z.heute, von = A.T[0] || z.heute; if (A.P.length === 1 && !B.P.length && A.T.length < 3) return zwei(`Trag eine Krankmeldung für ${P[0]} ein, vom ${anzeigeTag(von)} bis ${anzeigeTag(bis)}`, `Such Ersatz für ${P[0]} am ${anzeigeTag(d)}`); }
    const s = /^(.*?(?:zugesagt|ja\s+gesagt|bestätigt).*?)[,;]?\s+und\s+(schick\S*\s+(?:ihm|ihr)\s+.*adresse.*)$/iu.exec(q); if (s && T.length === 1 && !/unterkunft|hotel|pension/iu.test(q)) { const l = schichtenDer(planWochen({ welt: o.welt }) || [], { name: P[0] }, T[0]); return zwei(`${P[0]} hat für den ${anzeigeTag(T[0])} zugesagt`, `Schreib ${P[0]}: Dein Einsatz${am}${l.length === 1 ? ` ist in ${txt(l[0].ort)}` : ""}. Die Adresse steht in deiner App`); }
    const u = /^((?:storn|streich|cancel)\S*\s.*urlaub.*?)[,;]\s+(?:dafür|und|aber)\s+(.*(?:frei|urlaub).*)$/iu.exec(q); if (u) { const A = zerlegen(u[1], { jetzt: new Date(), ...o }), B = zerlegen(u[2], { jetzt: new Date(), ...o }); if (A.T.length && A.T.length < 3 && B.T.length && B.T.length < 3) { const sp = (l) => (l.length === 2 ? `vom ${anzeigeTag(l[0])} bis ${anzeigeTag(l[1])}` : `am ${anzeigeTag(l[0])}`); return zwei(`Storniere den Urlaub von ${P[0]} ${sp(A.T)}`, `Trag Urlaub für ${P[0]} vom ${anzeigeTag(B.T[0])} bis ${anzeigeTag(B.T.at(-1))} ein`); } }
  }
  return null;
}
/** Zuerst gerufen : die älteren Leser nähmen aus « Bruno raus, Ida rein » nur das Herausnehmen, und fragten bei der Uhrzeit nach einer Baustelle, die schon im Plan steht. */
export function planZuerst(roh, o = {}) { const q = txt(roh).replace(/\s+/gu, " "); if (!(o.kontext && o.kontext.drole) || q.length < 8 || q.length > 120 || !planWochen({ welt: o.welt })) return null; const z = zerlegen(q, { jetzt: new Date(), ...o }); return neuZuerst(z, q, o, roh) || rausRein(z) || funktionDerPerson(z, q, o.welt) || zeitDerPerson(z, q, o.welt); }
/** Wörter, die der Plan nicht kennt. Viele davon : der Satz handelt von etwas anderem. */
const BEKANNT = /^(?:§[a-z]\d*|\d+|der|die|das|den|dem|des|er|sie|es|ihn|ihm|ihr|ihre[nmrs]?|sein|seine[nmrs]?|ich|du|wir|uns|mir|man|und|also|ja|ne|nein|nee|bitte|mal|doch|jetzt|noch|nur|auch|so|da|dann|dort|hier|gleich|gell|woll|wa|ist|sind|war|hat|haben|hab|habe|wird|werden|kann|kannst|können|könnte|soll|sollen|muss|darf|will|möchte|geht|kommt|macht|mach|machen|tu|tun|am|an|im|in|um|ab|auf|aus|bei|beim|bis|für|mit|nach|von|vom|zu|zum|zur|ins|ans|als|statt|anstatt|sondern|nicht|kein\p{L}*|ein\p{L}*|schicht\p{L}*|dienst|einsatz|einsätze|plan|wochenplan|planung|einteilung|eintrag|eintragen|baustelle|posten|platz|leute|mann|team|trag|setz|nimm|streich\p{L}*|lösch\p{L}*|leg|plan\p{L}*|teil|schick|pack|hol|brauch\p{L}*|brauche?n?|frei|raus|weg|rein|rüber|heute|morgen|nichts|alles|alle|ganze\p{L}*|mehr|weniger|zu|viel|viele|arbeit\p{L}*|dass|weil|wegen|hör|sag|okay|ok|gut|passt|name|eben|gerade|versetz\p{L}*|verschieb\p{L}*|verleg\p{L}*|umsetz\p{L}*|umplan\p{L}*|umhäng\p{L}*|funktion|steht|stell|änder\p{L}*|heißen|neu|neue|führen|laufen|sein|dafür|dabei|einteilen|einplanen|rausnehmen|entfern\p{L}*|liste|später|früher|erst|schon|schluss|uhr|zeit|kalender|fest|hält|übernimmt|andere[nmrs]?|ort|woanders|nämlich|fehlt|zieh|schieb|dorthin|besser|du,)$/u;
const uebrig = (t) => t.replace(/[^\p{L}\p{N}§\s]/gu, " ").split(/\s+/u).filter((w) => w && !BEKANNT.test(w)).length;
/** « nur bis zwei », « um eins weg » : am Nachmittag. */
const spaet = (u) => (+u.slice(0, 2) && +u.slice(0, 2) < 6 ? `${+u.slice(0, 2) + 12}${u.slice(2)}` : u);
/** « nicht SA » allein sagt nicht, was sie sein soll. */
const nurNicht = (t, F) => F.length === 1 && /(?:nicht|kein\S*)\s+(?:als\s+)?§f1/u.test(t);
const enden = (h) => { const [j, m] = [+h.slice(0, 4), +h.slice(5, 7)]; return [1, 2, 3].map((n) => { const d = new Date(Date.UTC(j, m - 1 + n + 1, 0, 12)); return d.toISOString().slice(0, 10); }); };
/** « bis Ende Februar », « bis März », « noch zwei Wochen » : nur ein Ende, das der Satz sagt. */
function laufEnde(t, T, h) {
  if (T.length === 1) return T[0]; if (T.length === 2 && /(?:bis|auf|zum|erst\s+am|der)\s+(?:den\s+|zum\s+)?§t2/u.test(t)) return T[1];
  const m = new RegExp(`(?:bis|ende(?:\\s+jetzt)?|auf)\\s+(?:zum\\s+)?(ende\\s+)?(${MON.join("|")})(?!\\p{L})`, "u").exec(t); if (!m || T.length) return null; const n = MON.indexOf(m[2]) + 1, j = +h.slice(0, 4) + (n < +h.slice(5, 7) ? 1 : 0); return new Date(Date.UTC(j, n, 0, 12)).toISOString().slice(0, 10);
}
/** → [Minuten, +1 später | −1 früher] ; ohne Zahl oder ohne Richtung null. */
function versatz(t) {
  const r = /(?:später|nach\s+hinten|spät)(?=\s|,|$)/u.test(t) ? 1 : /(?:früher|eher|vorziehen|vorzieh\S*|nach\s+vorne?)(?=\s|,|$)/u.test(t) ? -1 : 0; if (!r) return null;
  const m = /(?:um\s+)?(?:(eine?\s+)?(dreiviertel|viertel|halbe?)\s*stunde|(\d{1,3}|eine?|zwei|drei|vier)\s*(stunden?|std|minuten?|min)\.?(?=\s|,|$))/u.exec(t); if (!m) return null; const n = m[2] ? { dreiviertel: 45, viertel: 15 }[m[2]] || 30 : (+m[3] || ZAHL[m[3]] || 0) * (/^m/u.test(m[4]) ? 1 : 60); return n > 0 && n <= 600 ? [n, r] : null;
}

/** Heute und die nächsten zwei Wochen. */
const tageAb = (h) => Array.from({ length: 14 }, (_, i) => berlinTagPlus(h, i)), WTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], tagKurzText = (d) => `${WTAG[new Date(`${d}T12:00:00Z`).getUTCDay()]} ${anzeigeTag(d)}`, gross = (x) => x.replace(/^\p{L}/u, (c) => c.toUpperCase());
const AUCH = /^(.*?\S)[,;]?\s+und\s+(?:(?:am|für|im)\s+)?(\S+(?:\s+\S+)?)\s+(?:auch|ebenso|genauso|übrigens\s+auch|(?:gleich\s+)?noch\s?mal|gleich\s+wieder)$/iu, UND_TU = /^(.*?\S)[,;]?\s+und\s+((?:dann\s+|bitte\s+|gleich\s+|danach\s+)?(?:sag|gib|schick|frag|schreib|informier|ruf|buch|bring|bestell|meld|druck|nimm|setz|leg|zeig|erinner|häng|plan|vermerk|notier|streich|such|versetz|trag|verschieb|teil)\S*\s.+)$/iu;
/** Zwei Dinge in einem Satz : keines geht verloren. Beide stehen als Knopf da, der Mensch drückt das erste. */
function zweiDinge(q, o) {
  const roh = q.replace(/[.!\s]+$/u, ""), knopf = (x) => ({ text: x.length > 60 ? `${x.slice(0, 57)}…` : x, frage: x }), fragen = (a, b) => ({ kopf: "Das sind zwei Dinge", mehr: [a, b].map((x) => `${x}.`), frage: "Womit fange ich an?", chips: [knopf(a), knopf(b)] });
  let m = AUCH.exec(roh); if (m) { const a = lesen(m[1], o), T = zerlegen(`am ${m[2]}`, o).T; if (typeof a === "string" && T.length === 1 && (a.match(/\d\d\.\d\d\.\d{4}/gu) || []).length === 1) return fragen(a, a.replace(/\d\d\.\d\d\.\d{4}/u, anzeigeTag(T[0]))); }
  m = UND_TU.exec(roh); if (!m) return null; const a = lesen(m[1], o); if (typeof a !== "string") return null; const { P } = zerlegen(m[1], o), wer = P.length === 1 ? P[0] : null;
  const b = gross((wer && !zerlegen(m[2], o).P.length ? m[2].replace(/(^|\s)(?:ihm|ihr|ihn|sie)(?=\s|[,.]|$)/u, `$1${wer}`) : m[2]).replace(/^(?:dann|bitte|gleich|danach)\s+/iu, "")); return fragen(a, b);
}
const RAUS_W = /(?:raus|weg|streich\S*|aus\s+dem\s+plan|frei|leer|nicht\s+plan)/u;
/** Es fehlt der Tag, die Person oder der Ort : Wily fragt mit den Tagen, Leuten und Orten, die im Plan stehen. */
function fehltWas(q, o) {
  if (/\?/u.test(q) || q.length > 90) return null; const z = zerlegen(q, o), weeks = planWochen(o), roh = q.replace(/[.!\s]+$/u, ""), { P, O, T, W } = z; if (/(?:^|\s)(?:ich\s+komme?|komme?\s+ich|meine[nrms]?|mein)(?=\s|[,.]|$)/u.test(z.t) || (z.F.length && !T.length && /(?:künftig|jetzt?|kann|auch|dauerhaft|immer)(?=\s|[,.]|$)/u.test(z.t)) || FREMD.test(z.t) || ANDERSWO.test(z.t) || uebrig(z.t) > 5 || URLAUB.test(z.t) || !weeks || /^(?:wer|wo|wie|was|wann|zeig|sag|schreib|frag)(?=\s)/u.test(z.t)) return null;
  const weiter = tageAb(z.heute).slice(0, 7), ZV = /(?:verschieb|verleg|leg|andere[nr]?\s+tag|schicht\s+auf|umlegen)/u, ohneNr = /(?:^|\s)(?:die\s+)?ganze\s+woche|woche\s+ganze/u;
  const chips = (l) => l.filter((x) => typeof x.frage === "string").slice(0, 4), F = (kopf, frage, l) => (l.length ? { kopf, mehr: [], frage, chips: l } : null);
  if (P.length === 1 && !T.length && !W.length && ohneNr.test(z.t) && RAUS_W.test(z.t)) return F(`${P[0]}: Welche Woche?`, "Welche Woche soll frei sein?", chips([0, 7].map((n) => { const k = kwVon(berlinTagPlus(z.heute, n)); return { text: `KW ${k}`, frage: `Nimm ${P[0]} die ganze KW ${k} aus dem Plan` }; })));
  if (P.length + O.length === 1 && T.length < 2 && !z.U.length && !z.F.length && ZV.test(z.t) && !/kopier|nimm|dazu|zusätzlich/u.test(z.t)) {
    const wer = P[0] || `die Schicht in ${O[0]}`, da = (d) => (P[0] ? schichtenDer(weeks, { name: P[0] }, d).length : namenDort(weeks, O[0], d).length) > 0, satz = (a, b) => `Verschieb ${wer} vom ${anzeigeTag(a)} auf den ${anzeigeTag(b)}`;
    if (T.length && /auf\s+(?:den\s+)?§t1/u.test(z.t)) return F(`Von welchem Tag soll ich ${P[0] ? `die Schicht von ${P[0]}` : wer} verlegen?`, "Von welchem Tag?", chips(tageAb(z.heute).filter((d) => d !== T[0] && da(d)).map((d) => ({ text: tagKurzText(d), frage: satz(d, T[0]) }))));
    if (T.length && da(T[0])) return F(`Auf welchen Tag soll ich ${P[0] ? `die Schicht von ${P[0]}` : wer} verlegen?`, "Auf welchen Tag?", chips(weiter.filter((d) => d > T[0]).concat(berlinTagPlus(T[0], 1), berlinTagPlus(T[0], 2)).filter((d, i, l) => l.indexOf(d) === i).map((d) => ({ text: tagKurzText(d), frage: satz(T[0], d) }))));
    if (!T.length && P[0] && /andere/u.test(z.t)) { const d0 = weiter.find(da); if (d0) return F(`Auf welchen Tag soll ich die Schicht von ${P[0]} am ${anzeigeTag(d0)} verlegen?`, "Auf welchen Tag?", chips([1, 2, 3].map((n) => berlinTagPlus(d0, n)).map((d) => ({ text: tagKurzText(d), frage: satz(d0, d) })))); }
  }
  if (P.length === 1 && T.length === 1 && !z.F.length && /(?:änder\S*|ander\S*)\s.*funktion|funktion\s.*änder/u.test(z.t)) return F(`Welche Funktion soll ${P[0]} haben?`, "Welche Funktion?", chips(["SAS", "SI", "SA", "BÜP"].map((f) => ({ text: f, frage: `Ändere die Funktion von ${P[0]} am ${anzeigeTag(T[0])} auf ${f}` }))));
  if (P.length === 1 && T.length === 1 && !z.U.length && /nicht\s+so\s+lange/u.test(z.t)) return F(`Bis wann arbeitet ${P[0]} am ${anzeigeTag(T[0])}?`, "Bis wann?", chips(["12:00", "13:00", "14:00"].map((u) => ({ text: `${u} Uhr`, frage: `${P[0]} arbeitet am ${anzeigeTag(T[0])} nur bis ${u} Uhr` }))));
  if (O.length === 1 && !P.length && T.length === 1 && !z.U.length && /(?:uhrzeit|zeiten)/u.test(z.t) && /(?:änder|ander|neu)/u.test(z.t)) return F(`Welche Uhrzeit gilt in ${O[0]} am ${anzeigeTag(T[0])}?`, "Von wann bis wann?", chips([["06:00", "14:00"], ["07:00", "15:00"], ["22:00", "06:00"]].map(([a, b]) => ({ text: `${a} bis ${b} Uhr`, frage: `Ändere die Uhrzeit in ${O[0]} am ${anzeigeTag(T[0])} auf ${a} bis ${b} Uhr` }))));
  if (P.length === 1 && !T.length && !W.length) return F(`${P[0]}: Der Tag fehlt noch`, "An welchem Tag?", chips(tageAb(z.heute).filter((d) => schichtenDer(weeks, { name: P[0] }, d).length).map((d) => ({ text: tagKurzText(d), frage: lesen(`${roh} am ${anzeigeTag(d)}`, o) }))));
  if (O.length === 1 && !P.length && !T.length && !W.length) return F(`${O[0]}: Der Tag fehlt noch`, "An welchem Tag?", chips(tageAb(z.heute).filter((d) => namenDort(weeks, O[0], d).length).map((d) => ({ text: tagKurzText(d), frage: lesen(`${roh} am ${anzeigeTag(d)}`, o) }))));
  if (!P.length && T.length === 1) { const wen = /(?:^|\s)(?:einer|jemand|den\s+(?:einen\s+)?kollegen|der\s+kollege|eine\s+person)(?=\s|[,.]|$)/iu; if (wen.test(roh)) { const da = [...new Set(maVon(o.welt).map((m) => txt(m.name)).filter((n) => schichtenDer(weeks, { name: n }, T[0]).length))]; return F("Der Name fehlt noch", "Um wen geht es?", chips(da.map((n) => ({ text: n, frage: lesen(roh.replace(wen, ` ${n}`), o) })))); } }
  if (!P.length && !O.length && T.length === 1 && !/(?:kopier|§u1$)/u.test(z.t)) { const lang = /verlänger|laufzeit/u.test(z.t), da = [...new Set(weeks.flatMap((w) => (w.blocks || []).flatMap((b) => b.titles || [])).map(txt).filter(Boolean))].filter((x) => (lang ? weiter : [T[0]]).some((d) => namenDort(weeks, x, d).length)); return F("Die Baustelle fehlt noch", "Welche Baustelle?", chips(da.map((x) => ({ text: x, frage: lesen(`${roh} in ${x}`, o) })))); }
  return null;
}
/** « neuer Einsatz : Übungstal, 5.1., 22 bis 6, drei SI und ein SA ». Nach planSatz : « Neue Schicht … mit 1 SA » liest schon er. */
function neuePosten({ P, O, T, U, F, t }, q) {
  const am = T.length ? ` am ${anzeigeTag(T[0])}` : "", frage = /\?/u.test(q);
  if (!P.length && O.length === 1 && T.length === 1 && U.length === 2 && F.length > 0 && !frage && /(?:neue[nrs]?\s|leg\S*\s|anleg|dazu|brauch|einsatz|schicht)/u.test(t) && !/(?:nicht|kein|statt|absag)/u.test(t)) { const n = F.map((f, i) => { const m = new RegExp(`(?:^|\\s)(\\S+)\\s+§f${i + 1}`, "u").exec(t); return `${(m && zahlwort(m[1])) || 1} ${f}`; }); return `Leg in ${O[0]}${am} ${und(n)} als Posten an, ${U[0]} bis ${U[1]} Uhr`; }
  return null;
}
/** Der Satz, den eine Karte liest ; `{kopf,mehr,frage,chips}` ; null. */
export function planReden(roh, o = {}) {
  const drole = o.kontext && o.kontext.drole, q = txt(roh).replace(/\s+/gu, " "); if (!drole || q.length < 8 || q.length > 200 || !planWochen({ welt: o.welt }) || /^Bestätige\s+(?:die|meine)\s+Schicht\s/u.test(q) || /^(?:Plane|Setz|Nimm|Versetze|Ersetze|Verschieb|Sag|Leg|Frag|Erinnere|Ändere|Kopiere)\s.*\d\d\.\d\d\.\d{4}|^Plane\s.*\sam\s.*\sin\s.*\sein\.?$/u.test(q)) return null;   // so schreibt Wily selbst : schon fertig
  const z = { jetzt: new Date(), ...o }; return neuePosten(zerlegen(q, z), q) || zweiDinge(q, z) || lesen(q, z) || fehltWas(q, z);
}
