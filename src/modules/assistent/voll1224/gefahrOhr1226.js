// ============================================================
//  DAS OHR FÜR GEFAHR (MA-3, 26.12.2026, Ordre von COORD). PUR. Ein kleines geübtes Modell : es sagt nur, ob ein Satz nach Gefahr JETZT klingt (0 bis 1).
//  Warum : Regeln kannten 23 von 40 fremden Gefahrsätzen ; Dialekt, Akzent und neue Lagen lassen sich nicht einzeln aufschreiben. Hier zählen Wörter, Wortpaare und Wortteile.
//  Neu üben : node scripts/wily-gefahr-1226/ueben.mjs. Dieselbe Datei beim Üben und in der App.
// ============================================================
export const EIMER = 32768;
const platt = (s) => String(s == null ? "" : s).toLowerCase().replace(/ß/gu, "ss").normalize("NFD").replace(/[\u0300-\u036f]/gu, "").replace(/ł/gu, "l").replace(/ı/gu, "i").replace(/[’'`´]/gu, "");
const eimer = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h ^ (h >>> 15)) >>> 0) % EIMER; };
/** Was das Modell sieht : keine Zahlen, kein Satzzeichen außer « ? » ; bekannte Namen werden zu einer Marke. */
export function merkmale(satz, namen = []) {
  const N = new Set(namen.flatMap((n) => platt(n).split(/\s+/u)).filter((n) => n.length > 2));
  const w = (platt(satz).match(/[a-z]+|\d+|\?/gu) || []).slice(0, 60).map((x) => (/^\d/u.test(x) ? "0" : N.has(x) ? "NAME" : x)), m = new Set();
  w.forEach((x, i) => { m.add(eimer(`w${x}`)); if (i) m.add(eimer(`p${w[i - 1]} ${x}`)); if (x.length > 3 && x !== "NAME") { const y = `<${x}>`; for (const n of [3, 4, 5]) for (let k = 0; k + n <= y.length; k++) m.add(eimer(`t${y.slice(k, k + n)}`)); } });
  return [...m];
}
let G = null; const packen = (t) => { const b = atob(t), a = new Int8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i) << 24 >> 24; return a; };
export const setzen = (g) => { G = g ? { w: packen(g.w), s: g.s, b: g.b } : null; };
const GEHOERT = new Map();
/** 0 … 1 ; ohne Modell 0. */
export function klingtNachGefahr(satz, namen = []) {
  if (!G) return 0; const s = `${satz}|${namen.length}`; if (GEHOERT.has(s)) return GEHOERT.get(s); const f = merkmale(satz, namen); if (!f.length) return 0; let z = 0; for (const x of f) z += G.w[x]; const p = 1 / (1 + Math.exp(-(z * G.s / Math.sqrt(f.length) + G.b))); if (GEHOERT.size > 300) GEHOERT.clear(); GEHOERT.set(s, p); return p;
}
