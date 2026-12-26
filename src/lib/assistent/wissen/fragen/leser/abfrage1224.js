// JOSAN · l'outillage des questions neuves (S1, 24.12.2026) : le temps dit en entier, un seuil, une liste classée. PUR.
import { berlinTag } from "../../../../dates.js";
import { flachWorte, wortBekannt } from "../../../themaWahl1224.js";
import { txt, datum, plusTage, zeitraum, liste, aktive, zahl, monatWort } from "../werkzeug.js";

export const wortlaut = (x) => flachWorte(x.f.roh || x.f.text);
export const hat = (x, re) => re.test(` ${wortlaut(x)} `);
const ORD = { 1: 1, 2: 2, 3: 3, 4: 4, zweite: 2, dritte: 3, vierte: 4, ersten: 1, erste: 1, erstes: 1, zweiten: 2, zweites: 2, dritten: 3, drittes: 3, vierten: 4, viertes: 4 };
const zwei = (n) => String(n).padStart(2, "0"), monatsEnde = (j, m) => new Date(j, m, 0, 12).getDate();
/** La période dite, en entier : année, trimestre, « bis jetzt », « seit Montag », « bis Ende Februar », « ab dem 4.1. », sinon celle de la phrase, sinon `sonst` (« jahr », « monat », « woche », « tag », « alles »). */
export function zeitDer(x, sonst = "monat") {
  const t = ` ${wortlaut(x)} `, h = x.heute, [J, M] = h.split("-").map(Number), z = x.f.zeit; let r = null;
  const q = /(?:(\w+)\.? quartal|\bq([1-4])\b)/.exec(t);
  if (q) { let n = q[2] ? +q[2] : ORD[q[1]] || 0, j = J; if (!n) { n = Math.ceil(M / 3); if (/letzt|vorig|vergangen/.test(q[1])) { n -= 1; if (!n) { n = 4; j -= 1; } } else if (/nachst|kommend/.test(q[1])) { n += 1; if (n > 4) { n = 1; j += 1; } } } else if (/\bim ersten quartal\b/.test(t) && n < Math.ceil(M / 3) && /auslauf|laufen|ablauf|befrist|anste|geplant|kommend/.test(t)) j += 1;
    { const jahr = (/\b(20[2-3]\d)\b/.exec(t) || [])[1]; if (jahr) j = +jahr; else if (ORD[q[1]] && (/\b(?:letzte[sn]?|vorige[sn]?|vergangene[sn]?) jahr|vorjahr/.test(t) || (n > Math.ceil(M / 3) && /\b(?:war|waren|hatten|gab|lief)\b/.test(t)))) j = J - 1; }   // S2 26.12 : « im 3. Quartal » gab das laufende
    r = { art: "quartal", von: `${j}-${zwei(n * 3 - 2)}-01`, bis: `${j}-${zwei(n * 3)}-${monatsEnde(j, n * 3)}`, wort: `${n}. Quartal ${j}` }; }
  else if (/halbjahr/.test(t)) r = { art: "halbjahr", von: M > 6 ? `${J}-07-01` : `${J}-01-01`, bis: M > 6 ? `${J}-12-31` : `${J}-06-30`, wort: `${M > 6 ? "2." : "1."} Halbjahr ${J}` };
  else if (!z.genannt || (z.genannt === "monat" && !z.monate.length)) { const j = /\bletztes jahr|voriges jahr|im letzten jahr|vergangenes jahr/.test(t) ? J - 1 : /\bjahr\b|\bjahres\b/.test(t) ? J : +(/\b(20\d{2})\b/.exec(t) || [])[1] || (/\b(2[4-9])\b/.exec(/\b(?:unfalle|jahr|in) (2[4-9])\b/.exec(t)?.[0] || "") ? 2000 + +/(2[4-9])/.exec(t)[1] : 0); if (j) r = { art: "jahr", von: `${j}-01-01`, bis: `${j}-12-31`, wort: String(j) }; }
  if (!r) { if (!z.genannt && sonst === "jahr") r = { art: "jahr", von: `${J}-01-01`, bis: `${J}-12-31`, wort: String(J) }; else if (!z.genannt && sonst === "alles") r = { art: "alles", von: "2000-01-01", bis: "2099-12-31", wort: "" }; else r = { ...zeitraum(x.f, sonst === "alles" || sonst === "jahr" ? "monat" : sonst) }; }
  if (z.genannt && z.genannt !== "spanne" && /\b(?:seit|ab) (?:dem |montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\d|anfang|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|heute|morgen|gestern)/.test(t)) { const seit = /\bseit /.test(t); let von = r.von; if (seit && von > h) von = r.art === "tag" ? plusTage(von, -7) : `${+von.slice(0, 4) - 1}${von.slice(4)}`; r = { art: "ab", von, bis: seit ? h : "2099-12-31", wort: `${seit ? "Seit" : "Ab"} ${datum(von)}` }; }
  else if (z.genannt && z.genannt !== "spanne" && /\bbis (?:zum |ende |zu dem |\d|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember)/.test(t) && !/\bbis (?:jetzt|heute)/.test(t)) r = { art: "bis", von: h, bis: r.bis, wort: `Bis ${datum(r.bis)}` };
  else if (/\bin den nachsten (\w+) (wochen|monaten|tagen)\b/.test(t) || /\bin (\w+) (wochen|monaten)\b/.test(t)) { const m = /\bin (?:den nachsten )?(\w+) (wochen|monaten|tagen)\b/.exec(t), n = +m[1] || { zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, acht: 8, zehn: 10, zwolf: 12, paar: 3 }[m[1]] || 4; r = { art: "ab", von: h, bis: plusTage(h, n * (m[2] === "wochen" ? 7 : m[2] === "tagen" ? 1 : 30)), wort: `In den nächsten ${n} ${m[2] === "wochen" ? "Wochen" : m[2] === "tagen" ? "Tagen" : "Monaten"}` }; }
  if (r.art !== "tag" && r.von <= h && r.bis > h && /\bbis jetzt|\bbis heute|\bbisher|\bbislang|\bschon\b|\bwarens?\b|\bwar\b|\bgemacht\b|\bgearbeitet\b|\bgetankt|\bvertankt|\bausgegeben|\bgekloppt|\bgeleistet/.test(t)) r = { ...r, bis: h, bisJetzt: true, wort: `${r.wort || "Alles"}, bis heute` };
  return r;
}
/** Zwei Zeiten im Vergleich (« Oktober und November », « mehr als letzten Monat ») → [die frühere, die spätere], sonst null. */
export function zweiZeiten(x) {
  const t = ` ${wortlaut(x)} `, h = x.heute, mk = h.slice(0, 7), M = (k) => { const [j, m] = k.split("-").map(Number); return { art: "monat", von: `${k}-01`, bis: `${k}-${monatsEnde(j, m)}`, wort: monatWort(k) }; }, davor = (k) => plusTage(`${k}-01`, -1).slice(0, 7), laeuft = (z) => (z.von <= h && z.bis >= h ? { ...z, bis: plusTage(h, -1), wort: `${z.wort} bis gestern` } : z);
  const kw = [...t.matchAll(/ (?:kw|kalenderwoche) (\d{1,2})(?= )/g)].map((m) => +m[1]).filter((n) => n > 0 && n < 54);
  if (kw.length === 2 && kw[0] !== kw[1] && !/ bis /.test(t)) { const heuteMo = plusTage(h, -((new Date(`${h}T12:00:00`).getDay() + 6) % 7)), nr = (mo) => { const d = new Date(`${plusTage(mo, 3)}T12:00:00`), j = new Date(d.getFullYear(), 0, 1, 12); return Math.floor(Math.round((d - j) / 864e5) / 7) + 1; }; const such = (n) => { for (let i = 0; i < 53; i++) for (const k of i ? [-i, i] : [0]) { const mo = plusTage(heuteMo, k * 7); if (nr(mo) === n) return { art: "woche", von: mo, bis: plusTage(mo, 6), wort: `KW ${n}` }; } return null; }; const p = kw.map(such); if (p.every(Boolean)) return p.sort((a, b) => a.von.localeCompare(b.von)).map(laeuft); }
  const l = [...new Set(x.f.zeit.monate || [])].sort(); if (l.length === 2) return l.map(M).map(laeuft);
  if (!/ (?:mehr|weniger|starker|schwacher|hoher|niedriger|vergleich\w*|differenz|unterschied|wie|als|zu|gegen|gegenuber|statt|besser|schlechter) /.test(t)) return null;
  if (/ (?:letztes|voriges|vergangenes|letzten|vorigen) jahr(?:es)? | vorjahr/.test(t) && !/ wie viele? /.test(t)) { const m = (x.f.zeit.monate || []).length === 1 ? x.f.zeit.monat : null, z = m ? M(m) : { art: "jahr", von: `${h.slice(0, 4)}-01-01`, bis: `${h.slice(0, 4)}-12-31`, wort: h.slice(0, 4) }, jetzt = laeuft(z), alt = (d) => `${+d.slice(0, 4) - 1}${d.slice(4)}`; return [{ ...z, von: alt(z.von), bis: alt(jetzt.bis).replace(/02-29$/, "02-28"), wort: m ? `${monatWort(alt(m))}${jetzt.bis < z.bis ? " bis zum selben Tag" : ""}` : `${+h.slice(0, 4) - 1}${jetzt.bis < z.bis ? " bis zum selben Tag" : ""}` }, jetzt]; }
  if (/ (?:letzten|vorigen|letzter|vergangenen) monat | vormonat/.test(t)) return [M(davor(mk)), laeuft(M(mk))];
  if (/ (?:letzte|vorige|vergangene|letzter) woche | vorwoche/.test(t)) { const mo = plusTage(h, -((new Date(`${h}T12:00:00`).getDay() + 6) % 7)); return [{ art: "woche", von: plusTage(mo, -7), bis: plusTage(mo, -1), wort: "Letzte Woche" }, laeuft({ art: "woche", von: mo, bis: plusTage(mo, 6), wort: "Diese Woche" })]; }
  return l.length === 1 && l[0] < mk && / als /.test(t) ? [M(l[0]), laeuft(M(mk))] : null;
}
/** « unter 16 Euro », « über 120 », « mehr als 48 » → { op, zahl } ou null. */
const ZAHLWORT = { zwei: 2, drei: 3, vier: 4, "fünf": 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, "zwölf": 12, vierzehn: 14, "fünfzehn": 15, zwanzig: 20, dreissig: 30, vierzig: 40, "fünfzig": 50, sechzig: 60, neunzig: 90, hundert: 100 };
export function schwelle(x) {
  const t = ` ${String(x.f.roh || x.f.text).toLowerCase().replace(/ß/g, "ss").replace(/(\d)\.(\d{3})/g, "$1$2").replace(/(\d),(\d)/g, "$1.$2")} `, w = ZAHLWORT;
  const m = /(unter|weniger als|kleiner als|über|ueber|mehr als|länger als|laenger als|grösser als|höher als|mindestens|ab|(?:mehr|länger) wie)\s+(\d+(?:\.\d+)?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|vierzehn|fünfzehn|zwanzig|dreissig|vierzig|fünfzig|sechzig|neunzig|hundert)(?= |[.,?!])/.exec(t) || (/(\d+(?:\.\d+)?|hundert) (?:und mehr|plus)/.exec(t) || []).reduce((a, b, i) => (i === 1 ? [0, "über", b] : a), null);
  if (!m) return null; const n = +m[2] || w[m[2]] || 0; return n ? { op: /unter|wenig|klein/.test(m[1]) ? "<" : /mindestens|^ab$/.test(m[1]) ? ">=" : ">", zahl: n } : null;
}
export const erfuellt = (s, n) => (!s ? true : s.op === "<" ? n < s.zahl : s.op === ">=" ? n >= s.zahl : n > s.zahl);
export const schwelleWort = (s, einheit) => `${s.op === "<" ? "unter" : s.op === ">=" ? "mindestens" : "über"} ${zahl(s.zahl, Number.isInteger(s.zahl) ? 0 : 2)} ${einheit}`;
/** Toutes les personnes nommées dans la phrase (« Linus und Arvid »). */
export function leuteDer(x) {
  if (x.f.person && x.f.allein) return x.leute.filter((p) => txt(p.name) === x.f.person).slice(0, 1).concat({ id: "", name: x.f.person }).slice(0, 1);   // jede Person einzeln gefragt (fuerJeden)
  if (x.f.person && !/\bund\b|\boder\b|\bmit\b|,/.test(String(x.f.roh || ""))) { const m = x.leute.find((p) => txt(p.name) === x.f.person); return m ? [m] : [{ id: "", name: x.f.person }]; }
  const w = new Set(wortlaut(x).split(" ").flatMap((k) => [k, k.replace(/s$/, "")])), l = liste(x.leute).filter((m) => { const k = flachWorte(m.name).split(" "); return k.length && (w.has(k[0]) || (k.length > 1 && k.slice(1).some((y) => (y.length > 4 || (y.length > 2 && !wortBekannt(y))) && w.has(y)))); });
  const voll = l.filter((m) => flachWorte(m.name).split(" ").every((k) => w.has(k))); const vor = new Set(voll.map((m) => flachWorte(m.name).split(" ")[0])), r = voll.length ? l.filter((m) => voll.includes(m) || (w.has(flachWorte(m.name).split(" ")[0]) && !vor.has(flachWorte(m.name).split(" ")[0]))) : l;
  return r.length ? r : x.f.person ? [{ id: "", name: x.f.person }] : [];
}
/** Un nom de la liste dont chaque mot utile est dans la phrase. */
export function dingDer(x, l, name, { teil = true } = {}) {
  const w = wortlaut(x).split(" "), sitzt = (k) => w.some((y) => y === k || (k.length > 3 && (y === `${k}s` || y === `${k}n` || y === `${k}en`))), LEER = new Set(["ubung", "der", "die", "das", "gbf", "hbf", "bf", "projekt", "haus"]);
  const mit = liste(l).map((o) => ({ o, k: flachWorte(txt(name(o)).replace(/\([^)]*\)/g, " ")).split(" ").filter(Boolean) })).filter((e) => e.k.length);
  const ganz = mit.filter((e) => e.k.every(sitzt)).sort((a, b) => b.k.length - a.k.length); if (ganz.length) return ganz[0].o;
  if (!teil) return null; const t = mit.filter((e) => e.k.some((k) => k.length > 3 && !LEER.has(k) && sitzt(k))); return t.length === 1 ? t[0].o : null;
}
export const jeName = (l, von, wert) => { const m = new Map(); for (const e of l) { const k = von(e); if (k) m.set(k, (m.get(k) || 0) + wert(e)); } return [...m].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)); };
export const tage = (von, bis) => { let n = 0; for (let d = von; d <= bis && n < 800; d = plusTage(d, 1)) n++; return n; };
export const tagAus = (v) => { const s = txt(v); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : s ? (isNaN(new Date(s)) ? "" : berlinTag(new Date(s))) : ""; };
export const aktiv = aktive;
