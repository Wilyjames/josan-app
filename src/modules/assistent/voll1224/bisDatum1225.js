// A4, 25.12.2026 (Ordre du Chef : « Wily doit faire tous les Aufträge ») — « bis Ende März », « bis KW 14 », « auf 12.3. », « zum 15. », « bis Monatsende » → ein Tag. PUR.
// Der gemeinte Tag ist der letzte im Satz, der nicht nach « nicht / statt » steht. Ohne Tag : "" (die Karte fragt).
import { klein } from "../handelnBueroHilfe.js";
const MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], z = (n) => String(n).padStart(2, "0"), de = (j, m, t) => `${z(t)}.${z(m)}.${j}`;
const letzter = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate(), plus = (d, n) => new Date(d.getTime() + n * 86400000), alsDe = (d) => de(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
/** Ostersonntag (Gauß / Meeus). */
function ostern(j) { const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(Date.UTC(j, Math.floor(n / 31) - 1, (n % 31) + 1)); }
/** `heute` : TT.MM.JJJJ. */
export function bisDatum(satz, heute) {
  const [t0, m0, j0] = String(heute || "").split(".").map(Number); if (!j0) return ""; const s = klein(satz), H = Date.UTC(j0, m0 - 1, t0), l = [], jahr = (m, t, j) => (j ? Number(j) : Date.UTC(j0, m - 1, t) < H ? j0 + 1 : j0), rein = (i, wert) => { if (wert && !/(?:nicht|nix|statt|anstatt)\s+(?:(?:am|bis|zum|ende|den|der|erst|schon)\s+){0,2}$/u.test(s.slice(Math.max(0, i - 24), i))) l.push([i, wert]); };
  for (const [v, a, t, m, y] of [...s.matchAll(/(^|[^\d.])(\d{1,2})\.\s?(\d{1,2})(?:\.\s?(20\d\d|\d\d)?)?(?![\d%])/gu)].map((x) => [x.index + x[1].length, x[0], +x[2], +x[3], x[4]])) if (a && t >= 1 && t <= 31 && m >= 1 && m <= 12) rein(v, de(jahr(m, t, y ? (y.length === 2 ? 2000 + +y : +y) : 0), m, t));
  for (const m of s.matchAll(new RegExp(`(?:(\\d{1,2})\\.\\s*|(anfang|mitte|ende)\\s+(?:vom\\s+)?|)(${MON.join("|")})(?:\\s+(20\\d\\d))?(?!\\p{L})`, "gu"))) { const mo = MON.indexOf(m[3]) + 1, j = jahr(mo, m[1] ? +m[1] : 28, m[4]); rein(m.index, de(j, mo, m[1] ? +m[1] : m[2] === "anfang" ? 5 : m[2] === "mitte" ? 15 : letzter(j, mo))); }
  for (const m of s.matchAll(/(?:\bkw|kalenderwoche)\s*(\d{1,2})(?!\d)/gu)) { const w = +m[1]; for (const j of [j0, j0 + 1]) { const v = new Date(Date.UTC(j, 0, 4)), mo = plus(v, -((v.getUTCDay() + 6) % 7) + (w - 1) * 7), fr = plus(mo, 4); if (fr.getTime() >= H) { rein(m.index, alsDe(fr)); break; } } }
  for (const m of s.matchAll(/\b(monatsende|ende\s+(?:des\s+monats|vom\s+monat)|jahresende|ende\s+(?:der|nächster|nächste)\s+woche|ostern|pfingsten|pfingschte)(?!\p{L})/gu)) { const w = m[1]; if (/monat/u.test(w)) rein(m.index, de(j0, m0, letzter(j0, m0))); else if (w === "jahresende") rein(m.index, de(j0, 12, 31)); else if (/woche/u.test(w)) { const d = new Date(H); rein(m.index, alsDe(plus(d, ((12 - d.getUTCDay()) % 7) + (/nächst/u.test(w) ? 7 : 0)))); } else for (const j of [j0, j0 + 1]) { const o = plus(ostern(j), w === "ostern" ? 0 : 49); if (o.getTime() >= H) { rein(m.index, alsDe(o)); break; } } }
  for (const m of s.matchAll(/(?:\bbis(?:\s+zum)?|\bauf(?:\s+den)?|\bzum|\bam|\bende|\bschluss(?:\s+am)?|\bnach\s+hinten,?|\bneu:?)\s+(\d{1,2})\.(?!\s?\d)(?!\s*(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))/gu)) { const t = +m[1]; if (t < 1 || t > 31) continue; let j = j0, mo = m0; while (t > letzter(j, mo) || Date.UTC(j, mo - 1, t) < H) { mo += 1; if (mo > 12) { mo = 1; j += 1; } } rein(m.index, de(j, mo, t)); }
  return l.length ? l.sort((a, b) => a[0] - b[0]).at(-1)[1] : "";
}
/** « zwei Wochen », « ein Monat », « 10 Tage » nach einem Tag (JJJJ-MM-TT) → JJJJ-MM-TT. */
const ZAHL = { ein: 1, eine: 1, einen: 1, ne: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, zwölf: 12, vierzehn: 14 };
export function dauerNach(iso, dauer) {
  const m = /(\d{1,3}|\p{L}+)\s+(tag|woche|monat)/iu.exec(klein(dauer)), n = m ? Number(m[1]) || ZAHL[m[1]] || 0 : 0; if (!n || !/^\d{4}-\d\d-\d\d$/u.test(iso || "")) return ""; const d = new Date(`${iso}T12:00:00Z`);
  if (m[2] === "monat") { const t = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); d.setUTCDate(Math.min(t, letzter(d.getUTCFullYear(), d.getUTCMonth() + 1))); } else d.setUTCDate(d.getUTCDate() + n * (m[2] === "woche" ? 7 : 1)); return d.toISOString().slice(0, 10);
}
