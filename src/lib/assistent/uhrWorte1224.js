// MA-3 · 24.12.2026 — LES HEURES COMME ON LES DIT. Le micro rend « von sieben bis halb vier », les lecteurs attendent « von 7 bis 3:30 ». Pur.
//  Seulement là où une heure est attendue : après von, bis, um, ab, gegen, seit, halb, viertel, ou devant « Uhr ».
const ZAHL = { ein: 1, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, zwoelf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, fuenfzehn: 15,
  sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, einundzwanzig: 21, zweiundzwanzig: 22, dreiundzwanzig: 23, vierundzwanzig: 24, dreißig: 30, dreissig: 30, fünfunddreißig: 35, vierzig: 40, fünfundvierzig: 45, fünfzig: 50 };
const W = `(?:${Object.keys(ZAHL).sort((a, b) => b.length - a.length).join("|")}|\\d{1,2})`, VOR = "(\\b(?:von|bis|um|ab|gegen|seit)\\s+)", E = "(?![\\p{L}\\d:.])";
const n = (w) => (/^\d+$/u.test(w) ? Number(w) : ZAHL[w.toLowerCase()]);
const vorher = (h) => (h === 1 ? 12 : h - 1);
const uhr = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
const REGELN = [
  [new RegExp(`\\bhalb\\s+(${W})${E}`, "giu"), (_, h) => uhr(vorher(n(h)), 30)],
  [new RegExp(`\\b(?:drei\\s?viertel)\\s+(${W})${E}`, "giu"), (_, h) => uhr(vorher(n(h)), 45)],
  [new RegExp(`\\bviertel\\s+nach\\s+(${W})${E}`, "giu"), (_, h) => uhr(n(h), 15)],
  [new RegExp(`\\bviertel\\s+vor\\s+(${W})${E}`, "giu"), (_, h) => uhr(vorher(n(h)), 45)],
  [new RegExp(`\\b(${W})\\s+uhr\\s+(${W})${E}`, "giu"), (g, h, m) => (n(h) <= 24 && n(m) < 60 ? uhr(n(h), n(m)) : g)],
  [new RegExp(`\\b(${W})(?=\\s+uhr\\b)`, "giu"), (_, h) => String(n(h))],
  [new RegExp(`${VOR}(${W})${E}`, "giu"), (_, v, h) => `${v}${n(h)}`],   // das Vorwort wird mitgelesen und zurückgegeben : ältere iPhones kennen kein « Lookbehind »
];
export const uhrWorte = (satz) => REGELN.reduce((s, [re, um]) => s.replace(re, um), String(satz == null ? "" : satz));

const min = (z) => { const m = /^(\d{1,2}):(\d{2})/u.exec(String(z || "")); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const weit = (a, b) => { const d = Math.abs(a - b) % 1440; return Math.min(d, 1440 - d); };
/** « bis 3:30 » un jour de 07:00–15:00 : 15:30. Entre l'heure dite et la même douze heures plus tard, la plus proche du plan ; une heure dite à 24 heures
 *  (13 et plus, ou « 03:30 ») reste. Sans plan : telle quelle. La carte montre l'heure avant le « Ja ». */
export function nahAmPlan(zeit, plan, roh = "") {
  const z = min(zeit), p = min(plan); if (z == null || p == null || z >= 780 || /^0\d/u.test(String(roh))) return zeit;
  const s = (z + 720) % 1440; if (weit(s, p) >= weit(z, p)) return zeit; return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
