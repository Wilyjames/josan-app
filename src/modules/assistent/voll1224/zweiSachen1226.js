// WILY · ZWEI SACHEN IN EINEM SATZ (Z1, 26.12.2026) — Fuhrpark, Kraftstoff, Material. Das Zweite ging still verloren : « KW 49 ins Archiv, und KW 50 gleich hinterher » legte nur KW 49 ab,
// « Sverres Beleg auf Testdorf, den von Bruno auf Musterstadt » nur einen Beleg. Jede Sache bekommt ihre Karte. Vor den allgemeinen Schnitten von zweiAuftraege1225.js. PUR.
import { euroGesagt } from "../../../lib/format.js"; import { txt } from "../handelnBueroHilfe.js"; import { sachen } from "./fuhrWort1225.js";
const UND = "\\s*(?:,\\s*(?:und\\s+)?|\\s+und\\s+)", WAGEN = "(?:kastenwagen|kleinwagen|kombi|bus|transporter|sprinter|caddy|vito|crafter)\\s+\\d{1,3}", AUCH = "(?:(?:auch|ebenfalls|genauso|gleich|mit|dazu|hinterher|noch|bitte)\\s*)+";
const ZAHL = { ein: 1, eine: 1, einen: 1, eins: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwölf: 12 }, zahl = (w) => ZAHL[String(w).toLowerCase()] || Number(w) || 0, gross = (s) => s.replace(/^\p{L}/u, (c) => c.toUpperCase()), re = (s) => new RegExp(`^${s}$`, "iu");
const STUECK = "\\d{1,6}\\s*(?:stück|stk)", T = {
  vorher: re(`(.+?\\sbis\\s+(?:zum\\s+)?(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4}).*?)${UND}erinner\\p{L}*\\s+mich\\s+(?:bitte\\s+)?(\\p{L}+|\\d{1,2})\\s+(tag|woche|monat)\\p{L}*\\s+(?:vorher|davor|zuvor)`),
  km: re(`(.+?)${UND}(?:häng|trag|schreib|notier|setz|gib|vermerk)\\p{L}*\\s+(?:(?:noch|auch|gleich|bitte|den|die)\\s+)*(?:kilometerstand|km-?\\s?stand|tacho\\p{L}*|kilometer)\\s+(?:(?:auf|mit|von)\\s+)?(\\d{2,3}[.\\s]?\\d{3})(?:\\s*(?:km|kilometer))?(?:\\s+(?:an|ein|auf|dazu))*`),
  dafuer: re(`(.+?)${UND}gib\\s+(.{2,40}?)\\s+(?:dafür|stattdessen|solange|so\\s+lange)\\s+(?:de[nm]|die|das)\\s+(${WAGEN})`),
  spaeter: re(`(.+?)${UND}((?:nächste|kommende|übernächste)\\p{L}*\\s+woche|(?:über)?morgen|am\\s+\\p{L}+tag|am\\s+mittwoch)\\s+auch\\s+(?:noch\\s+)?(?:de[nr]|die|das)\\s+(${WAGEN})`),
  artikel: re(`((?:bitte\\s+)?(?:neu\\s+anlegen|neue\\s+artikel|(?:neue\\s+)?artikel\\s+anlegen|leg\\p{L}*\\s+(?:neu\\s+)?an)\\s*:\\s*)(.+?,\\s*${STUECK})${UND}(.+?,\\s*${STUECK})`),
  woche: re(`(.*?(?:kw|woche)\\s*)(\\d{1,2})(\\s.*?|)${UND}(?:die\\s+)?(?:kw|woche)?\\s*(\\d{1,2})\\s+${AUCH}`),
  belege: re(`((?:buch|setz|leg|schreib|ordne)?\\p{L}*\\s*.*?(?:tank)?(?:beleg|quittung|bon)\\s+(auf|für|nach|zu)\\s+.+?)${UND}de[nr]\\s+von\\s+(.+?)\\s+(?:auf|für|nach|zu)\\s+(.+)`),
  karte: re(`((?:.*\\s)?\\p{L}+s\\s+tankkarte\\s+(sperren|bestellen|zurücknehmen))${UND}die\\s+(vom|von)\\s+(.+?)\\s+${AUCH}`),
  bedarf: re(`(bedarf\\s[^:]+:\\s*(?:\\d+|\\p{L}+)\\s+(\\p{L}{4,}).*?)${UND}bestell\\p{L}*\\s+(\\p{L}+|\\d{1,3})\\s+(?:(?:gleich|noch|bitte)\\s+)*nach`),
  betrag: re(`(.*(?:beleg|quittung).*?)${UND}(?:änder|setz|korrigier)\\p{L}*\\s+den\\s+betrag\\s+auf\\s+(\\d{1,4}(?:,\\d{2})?)\\s*(?:€|euro)`),
  papier: re(`(.+?)${UND}(?:leg|häng|heft|pack|füg)\\p{L}*\\s+(?:(?:auch|noch|gleich|bitte)\\s+)*(die|den)\\s+(\\p{L}*rechnung|tüv-?\\s?bericht)\\s+(?:(?:gleich|bitte|mit|noch)\\s+)*(?:dazu|an|dran|bei|ab|hinzu)`),
  zurueck: re(`(.+?)${UND}erinner\\p{L}*\\s+(?:sie|ihn)\\s+(?:auch\\s+)?an(?:s|\\s+das|\\s+die)\\s+(?:zurück(?:bringen|geben)|rückgabe)`),
};
const zwei = (links, satz, zeigt) => [{ satz: links, zeigt: links }, { satz, zeigt }];
/** Der Tag so viele Tage, Wochen oder Monate davor. */
function davor([t, m, j], n, was) { const d = new Date(Date.UTC(+j, +m - 1, +t, 12)); if (/^monat/iu.test(was)) { d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - n); d.setUTCDate(Math.min(+t, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); } else d.setUTCDate(d.getUTCDate() - n * (/^woche/iu.test(was) ? 7 : 1)); return d.toISOString().slice(0, 10); }
/** → [{ satz, zeigt }, { satz, zeigt }] oder null. */
export function zweiSachen(q, o = {}) {
  const s = txt(q).replace(/[\s.!]+$/u, "").replace(/(\D\d{1,2}\.\d{1,2})$/u, "$1."); if (!s || s.length > 260 || s.startsWith("⇢") || /\?/u.test(s)) return null; const D = (x) => sachen(x, o), ein = (l) => (l.length === 1 ? l[0] : null); let m;
  if ((m = T.vorher.exec(s))) { const n = zahl(m[5]), d = D(m[1]), iso = n && davor([m[2], m[3], m[4]], n, m[6]), w = ein(d.autos); if (!iso || iso <= d.heute) return null; const was = `${/tüv|hauptuntersuchung/iu.test(m[1]) ? "TÜV" : /führerschein/iu.test(m[1]) ? "Führerschein" : /versicherung/iu.test(m[1]) ? "Versicherung" : /vertrag/iu.test(m[1]) ? "Vertrag" : "Frist"}${w ? ` ${w.wort}` : d.p ? ` ${d.p}` : ""}`; return zwei(m[1], `Erinnere mich am ${iso.split("-").reverse().join(".")} an: ${was} läuft am ${m[2].padStart(2, "0")}.${m[3].padStart(2, "0")}.${m[4]} ab`, s.slice(m[1].length).replace(/^[\s,]*(?:und\s+)?/iu, "")); }
  if ((m = T.km.exec(s))) { const w = ein(D(m[1]).autos); return w ? zwei(m[1], `Kilometerstand ${w.wort}: ${m[2].replace(/[.\s]/u, "")}`, `Kilometerstand ${m[2]}`) : null; }
  if ((m = T.dafuer.exec(s))) { const p = ein(D(m[2]).personen), l = D(m[1]); return p && l.autos.length === 1 && !l.personen.includes(p) ? zwei(m[1], `Gib ${p} den ${gross(m[3])}`, `${m[2]}: ${gross(m[3])}`) : null; }
  if ((m = T.spaeter.exec(s))) { const w = ein(D(m[1]).autos), neu = w && m[1].replace(new RegExp(WAGEN, "iu"), gross(m[3])); return neu && neu !== m[1] ? zwei(m[1], `${neu.replace(/[\s,]+$/u, "")}, ${m[2]}`, `${m[3]}, ${m[2]}`) : null; }
  if ((m = T.artikel.exec(s))) return zwei(`${m[1]}${m[2]}`, `${m[1]}${m[3]}`, m[3]);
  if ((m = T.woche.exec(s)) && m[2] !== m[4]) return zwei(`${m[1]}${m[2]}${m[3]}`, `${m[1]}${m[4]}${m[3]}`, `KW ${m[4]}`);
  if ((m = T.belege.exec(s))) { const a = D(m[1]), b = D(`${m[3]} auf ${m[4]}`); return ein(a.personen) && a.ort && ein(b.personen) && b.ort && a.p !== b.p ? zwei(m[1], `Buch den Beleg von ${b.p} auf ${b.ort}`, `Beleg von ${m[3]}`) : null; }
  if ((m = T.karte.exec(s))) return zwei(m[1], `Tankkarte ${m[3]} ${m[4]} ${m[2]}`, `Tankkarte ${m[3]} ${m[4]}`);
  if ((m = T.bedarf.exec(s))) return zahl(m[3]) ? zwei(m[1], `Bestell ${zahl(m[3])} ${m[2]} nach`, `${zahl(m[3])} ${m[2]} nachbestellen`) : null;
  if ((m = T.betrag.exec(s))) { const p = ein(D(m[1]).personen); return p ? zwei(m[1], `Der Beleg von ${p} ist falsch, es waren ${euroGesagt(m[2])}`, `Betrag ${euroGesagt(m[2])}`) : null; }
  if ((m = T.papier.exec(s))) { const w = ein(D(m[1]).autos); return w ? zwei(m[1], `Leg ${m[2].toLowerCase()} ${/rechnung/iu.test(m[3]) ? "Rechnung" : "TÜV-Bericht"} zu ${w.wort} ab`, `${gross(m[3])} ablegen`) : null; }
  if ((m = T.zurueck.exec(s))) { const p = ein(D(m[1]).personen); return p ? zwei(m[1], `Schick ${p} eine Nachricht: Bitte denk an die Rückgabe`, `${p} erinnern`) : null; }
  return null;
}
