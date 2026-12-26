// WILY · KEINE ANGABE GEHT VERLOREN (MA-1, 25.12.2026) — was ein Tag mit seiner Woche meint, steht als Datum da, bevor eine Karte liest. PUR.
//  « freitag nächste woche », « übernächste woche dienstag », « freitag in einer woche », « montag bis mittwoch nächster woche », « letzte woche montag », « kw 2 dienstag » : jede Karte las das bisher anders, oft als ganze Woche.
//  Nur wo Tag und Woche zusammen gesagt sind. « nächsten Freitag », « nächste Woche » allein, « auf nächste Woche » (kopieren, verlegen) bleiben, wie sie sind.
import { merk } from "../../../lib/assistent/lauf1226.js"; import { euroGesagt } from "../../../lib/format.js"; import { wert } from "../../../lib/assistent/betragGesprochen1225.js";
import { alsMuster } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus, isoWeek } from "../../../lib/dates.js";

const TAGE = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], KURZ = { mo: 0, di: 1, mi: 2, do: 3, fr: 4, sa: 5, so: 6 };
const T = "(?:montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonnabends?|sonntags?)", KU = "(?:mo|di|mi|do|fr|sa|so)", BIND = "(?:\\s*(?:,|und|\\+|bis(?:\\s+(?:zum\\s+|einschließlich\\s+)?)?|-|–)\\s*(?:am\\s+)?)", ENDE = "(?![\\p{L}\\d])";
const ZAHL = { einer: 1, zwei: 2, drei: 3, vier: 4 };
const NAECHST = "n[äe](?:ch|g|x)?s?ch?s?te[rnsm]?", WO = "woch(?:e|a|n)?";   // auch « nächschte woch », « negschte wocha »
const WOCHE = `(?:(über${NAECHST}|${NAECHST}|kommende[rnsm]?|folgende[rnsm]?|letzte[rnsm]?|vorige[rnsm]?|vergangene[rnsm]?|vorletzte[rnsm]?|diese[rnsm]?)\\s+${WO}|kw\\s*(\\d{1,2}))`;
const TK = `(?:${T}|${KU})(?![\\p{L}])`, LISTE = `(?:${T}(?:${BIND}${TK})*|${KU}(?:${BIND}${TK})+)`;   // « so nächste Woche », « do » allein : kein Tag
const nr = (w) => { const k = w.toLowerCase().replace(/s$/u, ""); return k === "sonnabend" ? 5 : k in KURZ ? KURZ[k] : TAGE.indexOf(k); };
const de = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const montag = (iso) => berlinTagPlus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
/** Der Montag der gesagten Woche. Eine KW ohne Jahr ist die nächste an heute. */
function wocheAb(wort, kw, jetzt) {
  const mo = montag(berlinTag(jetzt)); if (kw != null) { for (let n = 0; n <= 26; n += 1) for (const v of [n, -n]) { const m = berlinTagPlus(mo, 7 * v); if (isoWeek(new Date(`${m}T12:00:00Z`)) === Number(kw)) return m; } return null; }
  const w = wort.toLowerCase(); return berlinTagPlus(mo, 7 * (/^über/u.test(w) ? 2 : /^(?:n[äe]|komm|folg)/u.test(w) ? 1 : /^vorl/u.test(w) ? -2 : /^(?:letz|vor|verg)/u.test(w) ? -1 : 0));
}
const setzen = (liste, mo) => { let vor = -1; return liste.replace(new RegExp(TK, "giu"), (w) => { let n = nr(w); if (n < 0) return w; if (n < vor) n += 7; vor = n; return de(berlinTagPlus(mo, n)); }).replace(/bis\s+einschließlich\s+/iu, "bis "); };
const VORN = new RegExp(`(^|[^\\p{L}\\d])(${LISTE})(\\s*,?\\s*)(?:in\\s+)?(?:(?:der|von|vo)\\s+)?${WOCHE}${ENDE}`, "giu"), HINTEN = new RegExp(`(^|[^\\p{L}\\d])(?:in\\s+der\\s+)?${WOCHE}(\\s*,?\\s*(?:und\\s+zwar\\s+)?(?:am\\s+|den\\s+|von\\s+|ab\\s+)?)(${LISTE})${ENDE}`, "giu");
const IN = new RegExp(`(^|[^\\p{L}\\d])(${T})(\\s+in\\s+(einer|zwei|drei|vier)\\s+wochen?)${ENDE}`, "giu");
const UEBER = new RegExp(`(^|[^\\p{L}])über${NAECHST}\\s+(${T})${ENDE}`, "giu");
/** « wer arbeitet nächste Woche Mittwoch » : ohne Vorwort davor kommt « am » (ein Zeitraum : « vom ») dazu, sonst liest ihn keine Frage. */
const VORWORT = /(?:^|[^\p{L}])(?:am|ab|bis|vom|von|zum|für|den|dem|auf|nach|seit|vor|und|statt)\s+$/iu, mitWort = (davor, tage) => (VORWORT.test(davor) || /(?:,|und)\s*$/iu.test(davor) ? tage : `${/\sbis\s/u.test(tage) ? "vom" : "am"} ${tage}`);
const Z20 = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"], zahl = (w) => (/^\d+$/u.test(w) ? Number(w) : Z20.indexOf(w.toLowerCase().replace(/^ein[se]?n?$/u, "ein")));
/** « viertel nach fünf » → « 5:15 Uhr », « viertel vor sieben » → « 6:45 Uhr », « dreiviertel sechs » → « 5:45 Uhr ». « viertel sechs » heißt nicht überall dasselbe und bleibt. */
const STD = `(${Z20.slice(1).join("|")}|eins|\\d{1,2})(?:\\s*uhr)?${ENDE}`, VIERTEL = new RegExp(`(^|[^\\p{L}])(?:viertel\\s+(nach|vor|über)\\s+|(dreiviertel)\\s+)${STD}`, "giu");
const uhrAus = (s) => s.replace(VIERTEL, (g, v, wie, drei, w) => { const n = zahl(w); if (n < 1 || n > 24) return g; const zurueck = drei || /vor/iu.test(wie); return `${v}${zurueck ? (n + 23) % 24 : n}:${zurueck ? "45" : "15"} Uhr`; });
/** « ab übermorgen drei Tage Bruno in Modellingen », « für zwei Tage ab 13. Januar », « ab Mittwoch fünf Tage lang » : erster und letzter Tag stehen da. Nur im Plan und beim Fahrzeug ; Krank, Urlaub und Unterkunft zählen selbst. */
const TAGQ = `(${T}|heute|übermorgen|morgen|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?)`, N = "(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|1?\\d)", AB_N = new RegExp(`(^|[^\\p{L}])ab\\s+${TAGQ}(\\s*,?\\s*)(?:für\\s+)?${N}\\s+tage(?:\\s+lang)?${ENDE}`, "iu"), N_AB = new RegExp(`(^|[^\\p{L}])(?:für\\s+)?${N}\\s+tage(?:\\s+lang)?\\s+ab\\s+${TAGQ}(?![\\p{L}\\d])`, "iu");
const SELBST = /(?:^|[^\p{L}])(?:krank\p{L}*|urlaub|frei|bett|zimmer|unterkunft|pension|haus|wohnung|hotel|nächte|frist|reserv\p{L}*)(?!\p{L})/iu;
function dauerAus(s, jetzt) {
  if (SELBST.test(s)) return s; const m = AB_N.exec(s), x = m ? null : N_AB.exec(s); if (!m && !x) return s; const w = m ? m[2] : x[3], n = zahl(m ? m[4] : x[2]), h = berlinTag(jetzt), k = w.toLowerCase(); if (n < 2 || n > 14) return s; let von;
  if (/^\d/u.test(k)) { const [t, mo, j] = k.split("."), p = (y) => `${y}-${mo.padStart(2, "0")}-${t.padStart(2, "0")}`, y = Number(h.slice(0, 4)); von = j ? p(j) : p(y) >= h ? p(y) : p(y + 1); } else { const plus = { heute: 0, morgen: 1, übermorgen: 2 }[k], d = (nr(k) - ((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7) + 7) % 7; von = berlinTagPlus(h, plus != null ? plus : d || 7); }
  return s.replace(m ? AB_N : N_AB, (_, v) => `${v}vom ${de(von)} bis ${de(berlinTagPlus(von, n - 1))}`);
}
/** Der Satz mit ausgeschriebenen Tagen ; ohne Tag samt Woche derselbe Satz. Nach einem Doppelpunkt steht ein Text, der bleibt. */
export function tageAusschreiben(...a) { return merk("tageAusschreiben", a, () => tageAusschreibenEinmal(...a), true); }   // Z2 26.12 : einmal je Lauf (lauf1226.js)
function tageAusschreibenEinmal(satz, jetzt = new Date()) {
  const s = String(satz == null ? "" : satz), i = s.search(/:\s/u), kopf = i > 0 ? s.slice(0, i) : s, rest = i > 0 ? s.slice(i) : ""; if (!/woch|(?:^|\s)kw\s*\d|einschl|inkl|übern|viertel|tage?(?!\p{L})/iu.test(kopf)) return s;
  let k = kopf.replace(new RegExp(`(^|\\s)bis\\s+(?:einschließlich|einschliesslich|einschl\\.?|inklusive|inkl\\.?)\\s+`, "giu"), "$1bis ");
  k = k.replace(UEBER, (g, v, t, ab, ganz) => { const h = berlinTag(jetzt), da = (nr(t) - ((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7) + 7) % 7; return `${v}${mitWort(`${ganz.slice(0, ab)}${v}`, de(berlinTagPlus(h, (da || 7) + 7)))}`; });   // « übernächsten Dienstag » war der nächste
  k = k.replace(IN, (g, v, t, _, z, ab, ganz) => { const n = nr(t), h = berlinTag(jetzt), da = (n - ((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7) + 7) % 7; return `${v}${mitWort(`${ganz.slice(0, ab)}${v}`, de(berlinTagPlus(h, (da || 7) + 7 * ZAHL[z.toLowerCase()])))}`; });
  k = k.replace(HINTEN, (g, v, wort, kw, mitte, liste, ab, ganz) => { const mo = wocheAb(wort, kw, jetzt), m = mitte.replace(/^\s*,?\s*(?:und\s+zwar\s+)?/u, ""); return !mo ? g : `${v}${m}${mitWort(`${ganz.slice(0, ab)}${v}${m}`, setzen(liste, mo))}`; });
  k = k.replace(VORN, (g, v, liste, _, wort, kw, ab, ganz) => { const mo = wocheAb(wort, kw, jetzt); return mo ? `${v}${mitWort(`${ganz.slice(0, ab)}${v}`, setzen(liste, mo))}` : g; });
  return dauerAus(uhrAus(k), jetzt) + rest;
}

const MONAT = /(?:^|\s)(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+(20\d{2}))?(?!\p{L})/iu;
/** « Mach die Nachweise vom Monat Dezember fertig » wurde « Bereite alle Leistungsnachweise vor », und die Karte fragte nach der Zeit. */
function monatKommtMit(roh, neu) {
  if (!/^Bereite\s[^:]*Leistungsnachweise\s+(?:für\s[^:]*\s)?vor[.!]?$/u.test(neu) || /\d|woche/iu.test(neu) || MONAT.test(neu)) return neu; const m = MONAT.exec(String(roh || "").split(/:\s/u)[0]); return m ? neu.replace(/\s+vor[.!]?$/u, ` im ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}${m[2] ? ` ${m[2]}` : ""} vor`) : neu;
}
const GRUND = /(?:^|[\s,])(?:wegen|weil|aufgrund|denn)\s+(?!de[mnr]\s*$)([^,;]{3,80})/iu, STORNO = /^(Sag\s+die\s+(?:\p{L}*s|S)chicht\s[^:]*?\sab)(?:[:,]\s*(.+?))?[.!]?$/u;
const gross = (x) => `${x[0].toUpperCase()}${x.slice(1)}`;
/** « Musterstadt fällt Dienstag aus wegen Regen » wurde « Sag die Schicht … ab », und die Karte fragte nach dem Grund, der schon gesagt war ; « … wegen Glatteis, alle absagen » trug « Alle absagen » als Grund ein. */
export function grundKommtMit(roh, neu) {
  const st = STORNO.exec(String(neu || "")); if (!st) return monatKommtMit(roh, String(neu || "")); const m = GRUND.exec(String(roh || "").split(/\?/u)[0]);
  const g = m && m[1].replace(new RegExp(`(?:\\s+(?:am\\s+)?(?:\\d{2}\\.\\d{2}\\.\\d{4}|${T}|heute|morgen|übermorgen|ab|abgesagt|absagen|streichen|aus))+[\\s.!]*$`, "iu"), "").replace(/[\s.!]+$/u, "").trim(); if (!g || g.length < 3 || /\s(?:nach|in|auf|am|kein\p{L}*)\s/iu.test(` ${g.split(" ").slice(0, 3).join(" ")} `) && /^wegen/iu.test(m[0].trim())) return neu;
  return st[2] && st[2].toLowerCase().includes(g.toLowerCase()) ? neu : `${st[1]}, ${gross(g)}`;
}
const UHRWORT = "(?:halb\\s+)?(?:\\d{1,2}(?:[:.]\\d{2})?|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)", SPANNE = new RegExp(`(?:^|\\s)(?:von\\s+)?(${UHRWORT})(?:\\s*uhr)?\\s*(?:bis|-|–)\\s*(${UHRWORT})(\\s*uhr)?(?![\\p{L}\\d.])`, "iu"), EIN_UHR = new RegExp(`(?:^|\\s)(um|ab|bis|gegen|auf)\\s+(${UHRWORT})(?:\\s*uhr)?(?![\\p{L}\\d.])`, "iu");
const uhrZeit = (w) => { const h = /^halb\s/iu.test(w), r = w.replace(/^halb\s+/iu, "").toLowerCase(), m = /^(\d{1,2})(?:[:.](\d{2}))?$/u.exec(r), n = m ? Number(m[1]) : zahl(r); if (n < 0 || n > 24) return null; const v = h ? (n + 23) % 24 : n % 24; return `${String(v).padStart(2, "0")}:${h ? "30" : (m && m[2]) || "00"}`; };
const PLAN = /^((?:Plane|Setz|Versetze|Verschieb)\s+(\p{Lu}[\p{L}-]+(?:\s\p{Lu}[\p{L}-]+)+)\s+am\s+(\d{2}\.\d{2}\.\d{4})\s+(?:nach|in)\s+[^:.]+?)(\s+ein)?[.!]?$/u, HAUS = "(?:haus|pension|wohnung|hotel|unterkunft|gasthof)\\s+[\\p{L}\\d-]+", TAGE_DE = /(\d{2})\.(\d{2})\.(\d{4})/u;
const HUNDERT = (x) => { const m = /^(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)?hundert$/iu.exec(x); return m ? (["ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"].indexOf((m[1] || "ein").toLowerCase()) + 1) * 100 : null; };
/** Z0 26.12 : « heute 14 bis 22 Uhr gearbeitet, Beispielhausen » meldete die Zeit still auf die Schicht in Musterstadt ; der Ort bleibt im Satz, die Karte vergleicht ihn (ma.js#istLesen) */
export function istOrt(roh, n) { let m;
  // « könnts ihr mir fünfhundert vorstrecken, des Auto is hi » : das Geld ist die Bitte, das Auto der Grund. Vorher ging ein Schaden an den Fuhrpark.
  if (/^Am Auto ist ein Schaden/u.test(n) && /(?:^|\s)(?:vorschuss|vorstreck\p{L}*|vorschie(?:ß|ss)\p{L}*|leih\p{L}*\s+(?:ihr\s+|du\s+)?(?:mir|ma)|vorab\s.*(?:geld|euro))(?!\p{L})/iu.test(roh)) { const w = String(roh).split(/[\s,.!?]+/u).map((x) => (/^\d+$/u.test(x) ? Number(x) : HUNDERT(x) || wert(x))).find((x) => x >= 20); return `Ich brauche einen Vorschuss${w ? ` von ${w} Euro` : ""}`; }
  if (/^Melde meine Ist-Zeiten\s/u.test(n) && !/\sin\s\p{Lu}/u.test(n) && (m = /(?:,\s*(?:in\s+|auf\s+)?|\s(?:in|auf|bei)\s+(?:der\s+[Bb]austelle\s+)?)(\p{Lu}[\p{L}-]{3,}(?:\s+(?:Gbf|Hbf|Bf|BÜ|Tunnel|Strecke))?)[.!\s]*$/u.exec(String(roh || "").replace(/\s+(?:gearbeitet|geschafft|gemacht)[.!\s]*$/iu, ""))) && !/^(?:Uhr|Pause|Stunden|Danke|Bitte|Heute|Gestern|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Urlaub|Krank|Baustelle|Arbeit|Feierabend)/u.test(m[1])) return `${n}, in ${m[1]}`; return n; }
/**
 *  Ein Leser hat aus `roh` den Satz `neu` gemacht und dabei etwas verloren oder verdreht (MA-1, 25.12, an 120 Sätzen fremder Hand). → der Satz mit der Angabe, `neu`, oder { frage, mehr } wenn man fragen muss.
 *  Uhrzeit im Plan · « 1,20 mehr die Stunde » · umziehen von A nach B · « um zwei Nächte verlängern, bis 30.12. » · « streich ihn beim Arvid ausm Auto » · Uhrzeit und Arbeit in der Werkstatt.
 */
export function angabenTreu(roh, neu, { leute = [] } = {}) {
  const r = String(roh || "").split(/:\s/u)[0], n = grundKommtMit(roh, neu).replace(/(\s(?:von|bis|ab|für))\s(Morgen|Heute|Übermorgen)(?=\s|$)/gu, (_, a, b) => `${a} ${b.toLowerCase()}`); let m;
  if ((m = /Stundensatz\s+(\d+(?:[,.]\d+)?)\s*€/u.exec(n)) && /(?:^|\s)(?:mehr|weniger|erhöh\p{L}*|drauf|zusätzlich|obendrauf)(?!\p{L})/iu.test(r) && !/(?:^|\s)(?:auf|statt|jetzt)\s+\d/iu.test(r)) return { frage: "Wie hoch ist der neue Stundensatz im Ganzen?", mehr: [`${euroGesagt(m[1], true)} ${/weniger/iu.test(r) ? "weniger" : "mehr"} habe ich verstanden. Eingetragen wird immer der ganze Satz, zum Beispiel 16,20 €. Es ist nichts geändert.`] };
  if ((m = PLAN.exec(n)) && !/\d:\d{2}|uhr/iu.test(n)) {
    const x = r.replace(/\d{1,2}\.\d{1,2}\.(?:\d{4})?/gu, " # "), sp = SPANNE.exec(x), a = sp && uhrZeit(sp[1]), b = sp && uhrZeit(sp[2]); if (a && b && a !== b && (sp[3] || /schicht|nacht|:/iu.test(x) || Number(b.slice(0, 2)) !== Number(a.slice(0, 2)) + 1)) return `${m[1]} von ${a} bis ${b} Uhr${m[4] || ""}`;
    const e = EIN_UHR.exec(x), u = e && uhrZeit(e[2]); if (u && /(?:^|\s)(?:erst|nur|schon|früher|später)(?!\p{L})/iu.test(x)) return `${m[2]} arbeitet am ${m[3]} ${/^bis/iu.test(e[1]) ? "nur bis" : "erst ab"} ${u} Uhr`;
  }
  if (/^Buche\s/u.test(n) && (m = new RegExp(`(?:^|\\s)(?:von|vom|aus)\\s+(?:de[rm]\\s+)?(${HAUS})\\s+(?:in|ins|nach|zu[rm]?)\\s+(?:(?:die|das|den|der)\\s+)?(${HAUS})`, "iu").exec(r))) { const alt = n.toLowerCase().indexOf(m[1].toLowerCase()); if (alt >= 0 && !n.toLowerCase().includes(m[2].toLowerCase())) return n.slice(0, alt) + m[2].split(/\s+/u).map(gross).join(" ") + n.slice(alt + m[1].length); }
  if (/^Verlängere\s+die\s+Unterkunft/u.test(n) && (m = /(?:^|\s)um\s+(eine?|zwei|drei|vier|fünf|sechs|sieben|\d{1,2})\s+(nächte?|tage?|wochen?)(?!\p{L})/iu.exec(r)) && /(?:aktuell|bisher|derzeit|momentan|jetzt|noch|geht|läuft)\s.*bis/iu.test(r)) return n.replace(TAGE_DE, (_, t, mo, j) => de(berlinTagPlus(`${j}-${mo}-${t}`, zahl(m[1]) * (/^woche/iu.test(m[2]) ? 7 : 1))));
  if ((m = /^Lösch\s+die\s+Fahrt\s+von\s+(.+?)\s+(am\s+\S+)[.!]?$/u.exec(n)) && /(?:^|\s)(?:bei[m]?|aus)\s.*auto(?!\p{L})/iu.test(r)) { const k = r.toLowerCase(), l = leute.filter((p) => p !== m[1] && new RegExp(`(?:^|[^\\p{L}])${alsMuster(p.toLowerCase().split(/[\s-]/u)[0])}(?!\\p{L})`, "u").test(k)); if (l.length === 1) return `Nimm ${m[1]} ${m[2]} aus dem Auto von ${l[0]}`; }
  if (/^Leg\s+einen\s+Werkstatt-Termin\s+an\s[^:]*$/u.test(n)) { const x = r.replace(/\d{1,2}\.\d{1,2}\.(?:\d{4})?/gu, " # "), e = /(?:^|\s)um\s+(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr)?(?!\d)|(?:^|[\s,])(\d{1,2})[:.](\d{2})\s*uhr/iu.exec(x), was = /(ölwechsel|reifenwechsel|winterreifen|sommerreifen|bremsen?|inspektion|hauptuntersuchung|ölstand|batterie|auspuff|kupplung|klimaanlage|scheibe|getriebe|zahnriemen|licht)(?!\p{L})/iu.exec(r); let y = n.replace(/!$|([^\d])\.$/u, "$1"); if (e && !/\sum\s+\d/u.test(y)) y += ` um ${e[1] || e[3]}:${e[2] || e[4] || "00"} Uhr`; if (was && !y.toLowerCase().includes(was[1].toLowerCase())) y += `: ${gross(was[1])}`; return y; }
  return n;
}
/** Für die Wache der Karte : dieselben Tage, wie die Karte sie trägt (« übernächsten Dienstag », « Montag in zwei Wochen », « Heilige Drei Könige »). */
export const tageGesagt = (s, jetzt) => { const h = berlinTag(jetzt), j = Number(h.slice(0, 4)); return tageAusschreiben(String(s).replace(/(^|[^\p{L}])(?:heilige\s+)?drei\s?könige?(?:stag)?(?!\p{L})/giu, (_, v) => `${v}06.01.${h.slice(5) <= "01-06" ? j : j + 1}`), jetzt); };
// ---- mehrere Tage, eine Karte ------------------------------------------------------------
const DATUM = "\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?", EINER = `(?:${T}|${DATUM}|heute|übermorgen|morgen)`, MEHRERE = new RegExp(`(^|[^\\p{L}\\d])(?:(?:am|vom|von|für)\\s+)?${EINER}(?:\\s*(?:,|und|bis(?:\\s+zum)?|-|–)\\s*(?:am\\s+)?${EINER})+(?![\\p{L}\\d])`, "iu");
/** « Setz Cleo zu Linus ins Auto, Montag bis Mittwoch » : die Fahrt-Karten kennen einen Tag. Jeder Tag wird für sich gelesen und geprüft ; eine Karte zeigt alle, ein « Ja » führt sie aus, und ein Tag, an dem es nicht geht, steht dabei. `tageIm` : planFrei.js. */
export const jederTag = (lesen, tageIm) => async (o) => {
  const kopf = o.satz.split(/:\s/u)[0], l = MEHRERE.test(kopf) ? tageIm(kopf, o.jetzt) : []; if (l.length < 2 || l.length > 7) return lesen(o); const je = [];
  for (const t of l) je.push({ t, r: await lesen({ ...o, satz: o.satz.replace(MEHRERE, (_, v) => `${v}am ${de(t)}`) }) }); const gut = je.filter((x) => !x.r.halt), wort = (x) => de(x.t);
  const nein = je.filter((x) => x.r.halt).map((x) => (x.r.halt.includes(de(x.t)) ? x.r.halt : `Am ${de(x.t)}: ${x.r.halt}`)); if (!gut.length) return { zeilen: [["Tage", l.map(de).join(", ")]], halt: nein[0].replace(/[\s.]+$/u, ".").replace(/([^.!?])$/u, "$1.") + (nein.length > 1 ? " An den anderen genannten Tagen geht es auch nicht." : "") };
  return { zeilen: [["Tage", gut.map(wort).join(", ")], ...gut.flatMap((x) => (x.r.zeilen || []).filter(([k]) => k !== "Tag").map(([k, v]) => [`${de(x.t).slice(0, 6)} ${k}`, v]))], offen: [...nein, ...new Set(gut.flatMap((x) => x.r.offen || []))], schritte: gut.flatMap((x) => (x.r.schritte || (x.r.schritt ? [x.r.schritt] : [])).map((s) => ({ ...s, text: s.text.includes(de(x.t)) ? s.text : `${s.text}, ${de(x.t)}` }))) };
};
