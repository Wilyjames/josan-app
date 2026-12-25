// Der Kern des Übens : Einbettung der Merkmale (gemittelt) → Klassen, wie fastText. Ohne fremdes Paket. Gleiche Saat = gleiches Modell.
export const zufall = (saat) => { let a = saat >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** daten : [{ k: Klasse als Zahl, w: Wörter, g: Gewicht, weich?: Map(Klasse → Anteil), was der große Lehrer darin liest }], stoere(w, rnd) → Wörter, merkmale(w) → Eimer, maske(k) → Klassen, die mit k im selben Haus stehen. */
export function ueben(daten, { klassen, eimer, dim = 48, runden = 12, lr = 0.35, saat = 7, stoere = (w) => w, merkmale, haus, nebenhaus = null, zwilling = null, glatt = 0.05, sagt = () => {} }) {
  const r = zufall(saat), E = new Float32Array(eimer * dim), A = new Float32Array(klassen * dim), B = new Float32Array(klassen); for (let i = 0; i < E.length; i++) E[i] = (r() - 0.5) / dim;
  const v = new Float32Array(dim), g = new Float32Array(dim), z = new Float32Array(klassen), N = daten.length * runden; let n = 0; const L = daten.slice();
  for (let e = 0; e < runden; e++) {
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } let summe = 0;
    for (const d of L) {
      const s = lr * (1 - n++ / N) * d.g, f = merkmale(stoere(d.w, r)); if (!f.length) continue; v.fill(0); g.fill(0); const m = f.length ** -0.75;
      for (const x of f) { const o = x * dim; for (let k = 0; k < dim; k++) v[k] += E[o + k]; } for (let k = 0; k < dim; k++) v[k] *= m;
      const K = d.haus && nebenhaus ? nebenhaus : haus[d.k], ZW = zwilling && zwilling[d.k].length > 1 ? zwilling[d.k] : null; let max = -1e9, su = 0; for (const c of K) { let p = B[c]; const o = c * dim; for (let k = 0; k < dim; k++) p += A[o + k] * v[k]; z[c] = p; if (p > max) max = p; }
      for (const c of K) { z[c] = Math.exp(z[c] - max); su += z[c]; } summe -= Math.log(z[d.k] / su + 1e-9);
      const ziel = glatt / K.length; for (const c of K) { const hart = (c === d.k ? 1 - glatt - (ZW ? 0.2 : 0) : ZW && ZW.includes(c) ? 0.2 / (ZW.length - 1) : 0) + ziel, err = (d.nur ? d.weich.get(c) || 0 : d.weich ? 0.35 * hart + 0.65 * (d.weich.get(c) || 0) : hart) - z[c] / su; if (err > -2e-5 && err < 2e-5) continue; const o = c * dim, h = s * err; for (let k = 0; k < dim; k++) { g[k] += err * A[o + k]; A[o + k] += h * v[k]; } B[c] += h * 0.1; }
      const h = s * m; for (const x of f) { const o = x * dim; for (let k = 0; k < dim; k++) E[o + k] += h * g[k]; }
    }
    sagt(e + 1, summe / L.length);
  }
  return { E, A, B, dim };
}
export function rechnen(M, f, K) {
  const { E, A, B, dim } = M, v = new Float32Array(dim), m = f.length ** -0.75; for (const x of f) { const o = x * dim; for (let k = 0; k < dim; k++) v[k] += E[o + k]; } for (let k = 0; k < dim; k++) v[k] *= m;
  const z = K.map((c) => { let p = B[c]; const o = c * dim; for (let k = 0; k < dim; k++) p += A[o + k] * v[k]; return p; }), max = Math.max(...z); let s = 0; const e = z.map((x) => { const y = Math.exp(x - max); s += y; return y; }); return e.map((x, i) => [K[i], x / s]).sort((a, b) => b[1] - a[1]);
}
/** Kleine Störungen, wie Ohr und Daumen sie machen : ein Wort fehlt, zwei tauschen, ein Buchstabe fehlt oder kippt, Laute des Dialekts. */
const LAUTE = [[/st/, "schd"], [/t/, "d"], [/p/, "b"], [/k/, "g"], [/ei/, "oi"], [/ei/, "ee"], [/au/, "oo"], [/ich/, "ick"], [/ich/, "i"], [/g/, "j"], [/en$/, "e"], [/en$/, "a"], [/e$/, ""], [/s$/, "sch"], [/ss?$/, "t"], [/ch/, "sch"], [/pf/, "f"], [/a/, "o"], [/er/, "a"], [/ie/, "i"], [/u/, "o"]];
export function stoere(w, r) {
  let x = w; const p = r();
  if (p < 0.25) return x;
  if (x.length > 4 && r() < 0.4) { const i = Math.floor(r() * x.length); x = x.filter((_, j) => j !== i); } if (x.length > 7 && r() < 0.3) { const a = r() < 0.5 ? 0 : 1; x = a ? x.slice(0, x.length - 2) : x.slice(2); }
  if (x.length > 3 && r() < 0.3) { x = x.slice(); const i = Math.floor(r() * (x.length - 1)); [x[i], x[i + 1]] = [x[i + 1], x[i]]; }
  if (r() < 0.5) x = x.map((y) => { if (y[0] === "q" || y.length < 4 || r() > 0.25) return y; const k = Math.floor(r() * y.length), a = r(); if (a < 0.5) { const [von, zu] = LAUTE[Math.floor(r() * LAUTE.length)]; return y.replace(von, zu); } return a < 0.75 ? y.slice(0, k) + y.slice(k + 1) : k + 1 < y.length ? y.slice(0, k) + y[k + 1] + y[k] + y.slice(k + 2) : y; });
  if (r() < 0.08) x = ["also", ...x]; else if (r() < 0.08) x = [["wily", "ah", "sag", "du", "ey", "hallo"][Math.floor(r() * 6)], ...x]; return x;
}
