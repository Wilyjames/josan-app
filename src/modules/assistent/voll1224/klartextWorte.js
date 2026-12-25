// S2, 25.12.2026 (Prüfung von Z0 : 318 Sätze, in Berlin, in Schwaben, in Bayern, am Telefon gesagt) — DAS WORT, WIE ES GESAGT WIRD → DAS WORT, WIE ES GESCHRIEBEN WIRD.
// Mundart, Zahlwörter (« achtaneinzgtausndzwoahundat »), Tage (« bis achten januar », « ende november 2029 ») und Wagen (« kasten zwoa », « bus sechse »). Nur für klartext1225.js : der Satz der Person bleibt auf dem Schirm, wie sie ihn sagte. PUR.
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js"; import { MUND_DREI } from "./klartextDrei1225.js";

const MUND = [
  ["jenehmig\\p{L}*", "genehmige"], ["jib|jibs", "gib"], ["leech|leg'?s", "leg"], ["nemm|nimmst", "nimm"], ["mach's|machs", "mach es"], ["sag's|sags", "sag es"], ["schmeiß|schmeiss", "schmeiß"], ["stell'?n|tua'?n", "stell ihn"], ["änder'?s|aender", "änder"], ["kiek", "schau"],
  ["arufa|oruafa", "anrufen"], ["wega", "wegen"], ["werra", "werden"], ["dit|det|des|dat|dis", "das"], ["nich|net|ned|nit|nischt|nischd", "nicht"], ["nimmer", "nicht mehr"], ["is|isch|iss", "ist"], ["sin|san", "sind"], ["ham|hom|hend", "haben"], ["hot", "hat"], ["ma|amol", "mal"], ["ick|icke|i", "ich"], ["em|eam|eahm", "ihm"], ["dr", "der"], ["een", "ein"], ["tach", "tag"], ["heißta", "heißt er"], ["zom", "zum"], ["schreibn", "schreiben"], ["vo", "von"], ["mitm", "mit dem"], ["schadn", "schaden"], ["kennzeichn", "kennzeichen"], ["letschter", "letzter"], ["kleinwagn", "kleinwagen"], ["grichtet", "repariert"], ["johr", "jahr"], ["dezemba", "dezember"], ["etz|etzt|jetz|jez", "jetzt"], ["heut", "heute"], ["morgn|morjen", "morgen"], ["zam", "zusammen"], ["zruck|zrück|zerück", "zurück"], ["zrückbracht|zruckbracht", "zurückgebracht"], ["gmacht", "gemacht"], ["gfehlt", "gefehlt"], ["ghört|ghert|jehört", "gehört"], ["goht", "geht"], ["foisch|falscha|falscher", "falsch"], ["olle", "alle"], ["fuhren", "fahrten"], ["leit", "leute"], ["aufjabe", "aufgabe"], ["jespräch", "gespräch"], ["jeführt", "geführt"], ["wejen", "wegen"], ["für'?n", "für den"], ["vonna|vom", "von"], ["schreiben(?=\\s+\\p{Lu}?\\p{Ll}+\\s+er\\s+soll)", "schreib"],
  ["hosa|hosn", "hosen"], ["jänner", "januar"], ["feber", "februar"], ["sonntach", "sonntag"], ["montach", "montag"], ["dienstach", "dienstag"], ["mittwoche", "mittwoch"], ["donnerstach", "donnerstag"], ["freitach", "freitag"], ["mittach", "mittag"], ["woch", "woche"], ["eitraga|eitragn|eintraga|eintragn", "eintragen"], ["aufsetza", "aufsetzen"], ["wegschicka", "wegschicken"], ["zuamacha", "zumachen"], ["reserviern", "reservieren"], ["ausgä|ausgea", "ausgeben"], ["verkaft", "verkauft"], ["umzogn", "umgezogen"], ["zoin", "zahlen"], ["kaputte?", "kaputt"], ["gerade?|grad", "gerade"], ["nehma", "nehmen"], ["euro'?s", "euro"], ["std\\.?", "stunden"], ["dezembr", "dezember"], ["überstd\\.?", "überstunden"], ["größ", "größe"], ...MUND_DREI,
].map(([w, z]) => [new RegExp(`(^|[^\\p{L}\\d])(?:${w})(?![\\p{L}])`, "giu"), `$1${z}`]);

const EINER = { ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19 }, ZEHNER = { zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
const schrift = (w) => w.toLowerCase().replace(/zwoa|zwoi|zwo(?!l)/gu, "zwei").replace(/fuff?z/gu, "fünfz").replace(/fümf|fuenf/gu, "fünf").replace(/zwoelf|zwelf/gu, "zwölf").replace(/hundat|hundad|hundrt/gu, "hundert").replace(/tausnd|dausnd/gu, "tausend").replace(/neinz/gu, "neunz").replace(/oans|oins/gu, "eins").replace(/zg/gu, "zig").replace(/dreißg|dreissig/gu, "dreißig").replace(/siebn[ea]?$/u, "sieben").replace(/sechse$/u, "sechs").replace(/zwanzge/gu, "zwanzig").replace(/(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)an?(?=(?:zwanz|dreiß|vierz|fünfz|sechz|siebz|achtz|neunz)ig)/gu, "$1und").replace(/undunddreißig/gu, "unddreißig");
/** « achthundertvierzig » → 840 ; `null` : kein Zahlwort. */
export function zahlwort(roh) {
  let w = schrift(roh), n = 0; if (!/^\p{L}+$/u.test(w)) return null;
  const klein = (x) => { if (x === "") return 0; if (EINER[x]) return EINER[x]; if (ZEHNER[x]) return ZEHNER[x]; const m = /^(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)und(\p{L}+)$/u.exec(x); return m && ZEHNER[m[2]] ? EINER[m[1]] + ZEHNER[m[2]] : null; };
  const hundert = (x) => { const m = /^(\p{L}*?)hundert(?:und)?(\p{L}*)$/u.exec(x); if (!m) return klein(x); const a = m[1] ? klein(m[1]) : 1, b = klein(m[2]); return a == null || b == null ? null : a * 100 + b; };
  const t = /^(\p{L}*?)tausend(?:und)?(\p{L}*)$/u.exec(w); if (t) { const a = t[1] ? hundert(t[1]) : 1; if (a == null) return null; n = a * 1000; w = t[2]; } const r = hundert(w); return r == null || (n === 0 && r === 0) ? null : n + r;
}
/** Zahlwörter zu Ziffern ; « ein, eine, einen » bleiben Artikel, « acht » in « Achtung » bleibt. « fünfe » = fünf. */
export const zahlen = (roh) => roh.replace(/(\d+(?:[.,]\d+)?)\s*tausend(?!\p{L})/giu, (_, n) => String(Math.round(parseFloat(n.replace(",", ".")) * 1000))).replace(/(?:(kunden?|projekt|übung|los)\s+)?(\p{L}{3,})/giu, (alle, name, w) => { if (name) return alle; if (/^(?:ein\p{L}{0,2}|eins)$/iu.test(w)) return /^eins$/iu.test(w) ? "1" : alle; const n = zahlwort(w) ?? (/e$/u.test(w) ? zahlwort(w.slice(0, -1)) : null); return n == null ? alle : String(n); });

const MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], MONAT = `(?:${MON.join("|")}|jan|feb|apr|jun|jul|aug|sept?|okt|nov|dez)`;
const monNr = (w) => { const k = w.toLowerCase().slice(0, 3); return MON.findIndex((m) => m.startsWith(k === "mae" ? "mär" : k)) + 1; };
const ORD = { erst: 1, zweit: 2, dritt: 3, viert: 4, fünft: 5, sechst: 6, siebt: 7, siebent: 7, acht: 8, neunt: 9, zehnt: 10, elft: 11, zwölft: 12, dreizehnt: 13, vierzehnt: 14, fünfzehnt: 15, sechzehnt: 16, siebzehnt: 17, achtzehnt: 18, neunzehnt: 19 };
/** « achten », « elfta », « dreißigsten », « 15ta » → 8, 11, 30, 15. */
export function ordnung(roh) {
  const w = schrift(roh), z = /^(\d{1,2})(?:t[aern]{0,2}|\.)$/u.exec(w); if (z) return Number(z[1]); const st = w.replace(/(?:en|er|es|e|a|n)$/u, ""); if (ORD[st] && w !== "acht" && st !== w) return ORD[st];
  const m = /^(\p{L}+)st$/u.exec(st); const n = m ? zahlwort(m[1]) : null; return n && n >= 20 && n <= 31 ? n : null;
}
const zwei = (n) => String(n).padStart(2, "0"), letzter = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();
const naechst = (tag, mon, heute, zurueck) => { const j = Number(heute.slice(0, 4)), alle = [j - 1, j, j + 1].map((y) => `${y}-${zwei(mon)}-${zwei(tag)}`); return zurueck ? alle.filter((x) => x <= heute).at(-1) : alle.find((x) => x >= berlinTagPlus(heute, -45)); };
const de = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
/** Ein Tag ohne Monat : der nächstliegende (« am 17. » am 24.12. ist letzte Woche, « am vierten » ist Januar). */
function naher(n, heute) { const y = Number(heute.slice(0, 4)), m = Number(heute.slice(5, 7)) - 1; return [-1, 0, 1].map((d) => new Date(Date.UTC(y, m + d, 1))).map((x) => [x.getUTCFullYear(), x.getUTCMonth() + 1]).filter(([a, b]) => n <= letzter(a, b)).map(([a, b]) => `${a}-${zwei(b)}-${zwei(n)}`).sort((a, b) => Math.abs(Date.parse(a) - Date.parse(heute)) - Math.abs(Date.parse(b) - Date.parse(heute)))[0]; }
/** Jeder gesagte Tag als Datum mit Jahr. `zurueck` : der Satz erzählt von gestern (« gemacht am 15ta »). */
export function tageKlar(roh, jetzt, zurueck = false) {
  const heute = berlinTag(jetzt); let s = roh.replace(/\bende\s+(20\d\d)(?!\d)/giu, "31.12.$1");
  s = s.replace(new RegExp(`(?:^|(?<v>[\\s,]))(?:ende|schluss)\\s+(${MONAT})(?:\\s+(20\\d\\d))?(?![\\p{L}\\d])`, "giu"), (...a) => { const g = a.at(-1), m = monNr(a[2]), y = a[3] ? Number(a[3]) : Number(naechst(1, m, heute, false).slice(0, 4)); return `${g.v || ""}${zwei(letzter(y, m))}.${zwei(m)}.${y}`; });
  s = s.replace(new RegExp(`(${MONAT})\\s+(\\p{L}{7,})(?![\\p{L}])`, "giu"), (alle, m, w) => { const n = zahlwort(w) ?? zahlwort(w.replace(/[ea]$/iu, "")); return n && n > 20 && n < 60 ? `${m} ${2000 + n}` : alle; });
  s = s.replace(new RegExp(`(bis\\s+)(?:zum\\s+)?(${MONAT})\\s+(20\\d\\d|\\d\\d)(?![\\p{L}\\d.])`, "giu"), (_, v, m, y) => { const jahr = y.length === 2 ? 2000 + Number(y) : Number(y); return `${v}${zwei(letzter(jahr, monNr(m)))}.${zwei(monNr(m))}.${jahr}`; });
  s = s.replace(new RegExp(`(^|[\\s,(])(\\d{1,2}\\.?|\\d{1,2}t[aern]{0,2}|\\p{L}{4,}(?:en|er|es|e|a|n|t))\\s+(${MONAT})(?:\\s+(20\\d\\d))?(?![\\p{L}\\d])`, "giu"), (alle, v, t, m, y) => { const n = /^\d{1,2}\.?$/u.test(t) ? parseInt(t, 10) : ordnung(t); if (!n || n > 31) return alle; const mo = monNr(m); return `${v}${y ? `${zwei(n)}.${zwei(mo)}.${y}` : de(naechst(n, mo, heute, zurueck))}`; });
  s = s.replace(/(^|[\s,(])(\d{1,2})\.(\d{1,2})\.(?!\d)/gu, (alle, v, t, m) => (+t > 31 || +m > 12 || !+t || !+m ? alle : `${v}${de(naechst(+t, +m, heute, zurueck))}`));
  s = s.replace(/(^|[\s,(])(\p{L}{3,}(?:en|er|e|a|n)|\d{1,2}\.?)(\s+(?:und|bis|-)\s+(?:zum\s+)?)(\d{2})\.(\d{2})\.(\d{4})/giu, (alle, v, t, m, a, b, c) => { const n = /^\d{1,2}\.?$/u.test(t) ? parseInt(t, 10) : ordnung(t); return n && n < Number(a) ? `${v}${zwei(n)}.${b}.${c}${m}${a}.${b}.${c}` : alle; });   // « siebter und achter Januar »
  s = s.replace(/(vor\s*:?\s+)(\d{1,2}\.)(?=\s\p{L})/giu, "$1am $2");   // « merk vor: 28. sozialversicherung melden »
  // « vom elften bis fünfzehnten », « ab dreißigsten », « am 17. », « fängt am vierten an » : der Monat steht im anderen Datum, sonst der nächste (oder der letzte) solche Tag.
  const nenntMon = new RegExp(`(?:^|\\s)(${MONAT})(?![\\p{L}])`, "iu").exec(s), da = /(\d{2})\.(\d{2})\.(\d{4})/u.exec(s);
  s = s.replace(/(^|[\s,(])((?:vom|von|am|ab|bis|zum|den|der)\s+(?:zum\s+)?|)(\d{1,2}\.(?!\d)|\d{1,2}t[aern]{0,2}|\p{L}{3,}(?:en|er|es|e|a|n))(?=$|[\s,.;!])/giu, (alle, v, w, t) => { const zahl = /^\d{1,2}\.$/u.test(t); if (!w && !/^\d/u.test(t)) return alle; if (zahl && !w && !/\s(?:bis|-)\s/u.test(s)) return alle; const n = ordnung(t); if (!n || n > 31) return alle; let iso;
    if (nenntMon) iso = naechst(n, monNr(nenntMon[1]), heute, zurueck); else if (da) iso = `${da[3]}-${da[2]}-${zwei(n)}`; else iso = naher(n, heute); return iso ? `${v}${w}${de(iso)}` : alle; });
  return s;
}
/** « kasten zwoa », « kastenwagen 1 », « bus fünfe », « vom siebna » → « Kastenwagen 2 », « Bus 5 », « Kleinwagen 7 ». */
export const wagenKlar = (s) => s.replace(/(^|[\s,(])(kasten(?:wagen)?|kleinwag(?:en|n)|bus|kombi)\s+(\d{1,2}|\p{L}{3,7})(?![\p{L}\d])/giu, (alle, v, a, n) => { const z = /^\d+$/u.test(n) ? Number(n) : zahlwort(n) ?? zahlwort(n.replace(/[ea]$/iu, "")); if (!z || z > 60) return alle; const art = /^kasten/iu.test(a) ? "Kastenwagen" : /^klein/iu.test(a) ? "Kleinwagen" : /^bus/iu.test(a) ? "Bus" : "Kombi"; return `${v}${art} ${z}`; });

export const mundart = (s) => MUND.reduce((x, [re, z]) => x.replace(re, z), s);
/** Der ganze Satz in Schriftdeutsch. */
export function schriftdeutsch(roh, jetzt, zurueck = false) { const s = wagenKlar(mundart(String(roh || "").replace(/\s+/gu, " ").trim())); return zahlen(tageKlar(s, jetzt, zurueck)).replace(/(\d) (?:euro|€) (\d\d)(?!\d)/giu, "$1,$2 Euro").replace(/\s+/gu, " "); }
