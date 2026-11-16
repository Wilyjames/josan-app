#!/usr/bin/env node
// B3 · L'ÉCART PAR BANDES RECALÉES (mesure qui fait foi, A 08.11) : la maquette est découpée en bandes de 120 px CSS
// (× échelle de la capture) ; chaque bande est recalée verticalement sur l'app (±décalage max, pas de 2 px) là où l'écart
// est minimal, puis comptée avec la tolérance de voisinage (--tolerance N, comme ecart.cjs). Écart = somme / total.
// Usage : node scripts/maquette/ecart-baender.cjs <maquette.png> <app.png> <diff.png> [echelle=1.359] [tolerance=3] [decalage-max-css=60]
// Sortie : « STRICT x % · TOL3 y % · BANDES+TOL3 z % ».
const fs = require("fs");
const { PNG } = require("pngjs");
const [, , a, b, out, sc = "1.359", tol = "3", dmax = "60"] = process.argv;
if (!out) { console.error("usage: <maquette.png> <app.png> <diff.png> [echelle] [tolerance] [decalage-max-css]"); process.exit(2); }
const A = PNG.sync.read(fs.readFileSync(a)), B = PNG.sync.read(fs.readFileSync(b));
const W = Math.min(A.width, B.width), CH = 24, R = +tol, S = +sc, BAND = Math.round(120 * S), DM = Math.round(+dmax * S);
const px = (I, x, y) => (y < 0 || y >= I.height || x < 0 || x >= I.width) ? null : (y * I.width + x) * 4;
const gleich = (i, j) => Math.abs(A.data[i] - B.data[j]) <= CH && Math.abs(A.data[i + 1] - B.data[j + 1]) <= CH && Math.abs(A.data[i + 2] - B.data[j + 2]) <= CH;
const gleichB = (i, j) => Math.abs(B.data[i] - A.data[j]) <= CH && Math.abs(B.data[i + 1] - A.data[j + 1]) <= CH && Math.abs(B.data[i + 2] - A.data[j + 2]) <= CH;
// zählt abweichende Pixel einer Bande bei Versatz dy (App-Zeile = Maquette-Zeile + dy), mit Nachbarschaft R (beide Richtungen)
function zaehle(y0, y1, dy, nachbar, D) {
  let n = 0;
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    const i = px(A, x, y), j = px(B, x, y + dy); let diff = false;
    if (i == null) continue;
    if (j == null) diff = true;
    else if (!gleich(i, j)) {
      diff = true;
      if (nachbar) { for (let v = -R; v <= R && diff; v++) for (let u = -R; u <= R; u++) { const k = px(B, x + u, y + dy + v); if (k != null && gleich(i, k)) { diff = false; break; } } }
    }
    if (!diff && nachbar && j != null) { // Gegenrichtung
      let ok = false; const jj = j;
      for (let v = -R; v <= R && !ok; v++) for (let u = -R; u <= R; u++) { const k = px(A, x + u, y + v); if (k != null && gleichB(jj, k)) { ok = true; break; } }
      if (!ok) diff = true;
    }
    if (diff) { n++; if (D) { const o = (y * W + x) * 4; D.data[o] = 230; D.data[o + 1] = 30; D.data[o + 2] = 60; D.data[o + 3] = 255; } }
  }
  return n;
}
const H = A.height, D = new PNG({ width: W, height: H });
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, i = px(A, x, y); D.data[o] = D.data[o + 1] = D.data[o + 2] = Math.round((A.data[i] + A.data[i + 1] + A.data[i + 2]) / 3 * 0.25 + 190); D.data[o + 3] = 255; }
const total = W * H;
const strict = zaehle(0, H, 0, false) / total * 100;
const tolOnly = zaehle(0, H, 0, true) / total * 100;
let sum = 0; const rows = [];
for (let y0 = 0; y0 < H; y0 += BAND) {
  const y1 = Math.min(H, y0 + BAND); let best = Infinity, bd = 0;
  for (let dy = -DM; dy <= DM; dy += 2) { const n = zaehle(y0, y1, dy, false); if (n < best) { best = n; bd = dy; } }
  const nb = zaehle(y0, y1, bd, true, D); sum += nb; rows.push({ y: Math.round(y0 / S), dy: Math.round(bd / S), pct: nb / (W * (y1 - y0)) * 100, anteil: nb });
}
if (process.env.BANDEN) for (const r of rows) console.log(`  y=${String(r.y).padStart(4)} css  décalage ${String(r.dy).padStart(3)}  écart ${r.pct.toFixed(1).padStart(5)} %  (${(r.anteil / total * 100).toFixed(2)} % du total)`);
fs.writeFileSync(out, PNG.sync.write(D));
console.log(`STRICT ${strict.toFixed(1)} % · TOL${R} ${tolOnly.toFixed(1)} % · BANDES+TOL${R} ${(sum / total * 100).toFixed(1)} %  → ${out}`);
