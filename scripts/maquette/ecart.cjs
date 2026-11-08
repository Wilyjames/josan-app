#!/usr/bin/env node
// L'ÉCART EN PIXELS entre deux captures 390×844 (maquette ↔ app), et l'image des différences.
// Porte (A, 08.11.2026) : écart < 1 %.
// Usage : node scripts/maquette/ecart.cjs <maquette.png> <app.png> <diff.png> [seuil%=1] [tolérance par canal=24]
// Sortie : « ECART 0.42 % (1380/329160 px) » ; code 0 sous le seuil, 1 au-dessus, 2 si tailles différentes.
const fs = require("fs");
const { PNG } = require("pngjs");
const [, , a, b, out, seuil = "1", tol = "24"] = process.argv;
if (!out) { console.error("usage: <maquette.png> <app.png> <diff.png> [seuil%] [tolérance]"); process.exit(2); }
const A = PNG.sync.read(fs.readFileSync(a)), B = PNG.sync.read(fs.readFileSync(b));
if (A.width !== B.width || A.height !== B.height) { console.log(`TAILLE ${A.width}x${A.height} ≠ ${B.width}x${B.height}`); process.exit(2); }
const D = new PNG({ width: A.width, height: A.height }); const t = +tol; let n = 0;
for (let i = 0; i < A.data.length; i += 4) {
  const diff = Math.abs(A.data[i] - B.data[i]) > t || Math.abs(A.data[i + 1] - B.data[i + 1]) > t || Math.abs(A.data[i + 2] - B.data[i + 2]) > t;
  const g = Math.round((A.data[i] + A.data[i + 1] + A.data[i + 2]) / 3 * 0.25 + 190);
  if (diff) { n++; D.data[i] = 230; D.data[i + 1] = 30; D.data[i + 2] = 60; } else { D.data[i] = D.data[i + 1] = D.data[i + 2] = g; }
  D.data[i + 3] = 255;
}
fs.writeFileSync(out, PNG.sync.write(D));
const total = A.width * A.height, pct = n / total * 100;
console.log(`ECART ${pct.toFixed(2)} % (${n}/${total} px) → ${out}`);
process.exit(pct < +seuil ? 0 : 1);
