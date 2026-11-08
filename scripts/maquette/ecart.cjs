#!/usr/bin/env node
// L'ÉCART EN PIXELS entre deux captures 390×844 (maquette ↔ app), et l'image des différences.
// Porte (A, 08.11.2026) : écart < 1 %.
// Usage : node scripts/maquette/ecart.cjs <maquette.png> <app.png> <diff.png> [seuil%=1] [tolérance par canal=24] [--tolerance N]
// Sortie : « ECART 0.42 % (1380/329160 px) » ; code 0 sous le seuil, 1 au-dessus, 2 si tailles différentes.
//
// --tolerance N (A, 08.11.2026 04:08Z — option additive, la mesure d'origine reste celle par
// défaut) : un pixel compte comme ÉGAL si un pixel de l'AUTRE image à ≤ N px de distance (carré
// de rayon N) est dans la tolérance par canal. Contrôlé dans les deux sens (A→B et B→A) : un
// pixel est différent si l'un des deux sens ne trouve aucun voisin égal. Raison mesurée : la
// référence contre elle-même décalée d'1 px donnait 6–7 % en mesure stricte.
const fs = require("fs");
const { PNG } = require("pngjs");
const args = process.argv.slice(2);
let rayon = 0;
const ti = args.indexOf("--tolerance");
if (ti >= 0) { rayon = Math.max(0, parseInt(args[ti + 1], 10) || 0); args.splice(ti, 2); }
const [a, b, out, seuil = "1", tol = "24"] = args;
if (!out) { console.error("usage: <maquette.png> <app.png> <diff.png> [seuil%] [tolérance] [--tolerance N]"); process.exit(2); }
const A = PNG.sync.read(fs.readFileSync(a)), B = PNG.sync.read(fs.readFileSync(b));
if (A.width !== B.width || A.height !== B.height) { console.log(`TAILLE ${A.width}x${A.height} ≠ ${B.width}x${B.height}`); process.exit(2); }
const W = A.width, H = A.height;
const D = new PNG({ width: W, height: H }); const t = +tol; let n = 0;
const gleich = (P, i, Q, j) => Math.abs(P[i] - Q[j]) <= t && Math.abs(P[i + 1] - Q[j + 1]) <= t && Math.abs(P[i + 2] - Q[j + 2]) <= t;
// un voisin de Q à ≤ rayon px de (x, y) égal au pixel de P en (x, y)
const nachbar = (P, Q, x, y) => {
  const i = (y * W + x) * 4;
  for (let dy = -rayon; dy <= rayon; dy++) {
    const yy = y + dy; if (yy < 0 || yy >= H) continue;
    for (let dx = -rayon; dx <= rayon; dx++) {
      const xx = x + dx; if (xx < 0 || xx >= W) continue;
      if (gleich(P, i, Q, (yy * W + xx) * 4)) return true;
    }
  }
  return false;
};
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 4;
  const diff = rayon > 0
    ? !(gleich(A.data, i, B.data, i) || (nachbar(A.data, B.data, x, y) && nachbar(B.data, A.data, x, y)))
    : !gleich(A.data, i, B.data, i);
  const g = Math.round((A.data[i] + A.data[i + 1] + A.data[i + 2]) / 3 * 0.25 + 190);
  if (diff) { n++; D.data[i] = 230; D.data[i + 1] = 30; D.data[i + 2] = 60; } else { D.data[i] = D.data[i + 1] = D.data[i + 2] = g; }
  D.data[i + 3] = 255;
}
fs.writeFileSync(out, PNG.sync.write(D));
const total = W * H, pct = n / total * 100;
console.log(`ECART ${pct.toFixed(2)} % (${n}/${total} px)${rayon ? ` [--tolerance ${rayon}]` : ""} → ${out}`);
process.exit(pct < +seuil ? 0 : 1);
