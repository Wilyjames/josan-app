#!/usr/bin/env node
// L'ÉCART PAR BANDES : la page entière, maquette ↔ app, bande par bande, chaque bande recalée à la
// verticale (±fenêtre px) avant de compter. Mesure la FIDÉLITÉ de chaque morceau, pas le décalage qui
// s'accumule du haut vers le bas (un écart de 1 px par carte suffit, sur 3000 px, à rougir toute la fin).
// À donner AVEC le chiffre brut d'ecart.cjs, jamais à sa place.
// Usage : node scripts/maquette/ecart-bandes.cjs <maquette.png> <app.png> <diff.png> [seuil%=5] [bande=120] [fenetre=60] [tolérance=24]
//  · la maquette est mise à la largeur de l'app (les images ecrans/*.png sont agrandies) ;
//  · sortie « ECART_BANDES 3.12 % (…) » ; code 0 sous le seuil, 1 au-dessus ;
//  · --tolerance N : la règle d'ecart.cjs (2b, A 08.11 04:08Z) appliquée APRÈS le recalage de chaque bande —
//    un pixel est égal si un voisin de l'autre image à ≤ N px est dans la tolérance par canal, dans les
//    deux sens. Mesure qui fait foi (A, 04:19Z) : bandes 120 px recalées + --tolerance 3, seuil < 5 %.
const fs = require("fs");
const { PNG } = require("pngjs");
const args = process.argv.slice(2);
let rayon = 0;
const ti = args.indexOf("--tolerance");
if (ti >= 0) { rayon = Math.max(0, parseInt(args[ti + 1], 10) || 0); args.splice(ti, 2); }
// --detail : une ligne par bande (y de l'app, décalage, % de la bande, part du total) — pour trouver ce qui pèse (A, 08.11).
const di = args.indexOf("--detail"); const detail = di >= 0; if (detail) args.splice(di, 1);
const zeilen = [];
const [fa, fb, out, seuil = "5", bandeS = "120", fenS = "60", tolS = "24"] = args;
if (!out) { console.error("usage: <maquette.png> <app.png> <diff.png> [seuil%] [bande] [fenetre] [tolérance]"); process.exit(2); }
const A0 = PNG.sync.read(fs.readFileSync(fa)), B = PNG.sync.read(fs.readFileSync(fb));
// mise à l'échelle de la maquette (moyenne de boîte) à la largeur de l'app
const k = A0.width / B.width, AH = Math.floor(A0.height / k);
const A = { width: B.width, height: AH, data: new Uint8Array(B.width * AH * 4) };
for (let y = 0; y < AH; y++) for (let x = 0; x < B.width; x++) {
  const x0 = Math.floor(x * k), x1 = Math.max(x0 + 1, Math.floor((x + 1) * k)), y0 = Math.floor(y * k), y1 = Math.max(y0 + 1, Math.floor((y + 1) * k));
  let r = 0, g = 0, b = 0, n = 0;
  for (let yy = y0; yy < y1 && yy < A0.height; yy++) for (let xx = x0; xx < x1 && xx < A0.width; xx++) { const i = (yy * A0.width + xx) * 4; r += A0.data[i]; g += A0.data[i + 1]; b += A0.data[i + 2]; n++; }
  const j = (y * B.width + x) * 4; A.data[j] = r / n; A.data[j + 1] = g / n; A.data[j + 2] = b / n; A.data[j + 3] = 255;
}
const t = +tolS, H = +bandeS, F = +fenS, W = B.width;
const px = (I, x, y) => (y * I.width + x) * 4;
const anders = (ya, yb, x) => { const i = px(A, x, ya), j = px(B, x, yb);
  return Math.abs(A.data[i] - B.data[j]) > t || Math.abs(A.data[i + 1] - B.data[j + 1]) > t || Math.abs(A.data[i + 2] - B.data[j + 2]) > t; };
// voisin de Q à ≤ rayon px de (x, yq) égal au pixel de P en (x, yp)
const nah = (P, yp, Q, yq, x) => { const i = px(P, x, yp);
  for (let dy = -rayon; dy <= rayon; dy++) { const yy = yq + dy; if (yy < 0 || yy >= Q.height) continue;
    for (let dx = -rayon; dx <= rayon; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue; const j = px(Q, xx, yy);
      if (Math.abs(P.data[i] - Q.data[j]) <= t && Math.abs(P.data[i + 1] - Q.data[j + 1]) <= t && Math.abs(P.data[i + 2] - Q.data[j + 2]) <= t) return true; } }
  return false; };
const verschieden = (ya, y, x) => ya < 0 || ya >= A.height || (anders(ya, y, x) && !(rayon > 0 && nah(A, ya, B, y, x) && nah(B, y, A, ya, x)));
const D = new PNG({ width: W, height: B.height });
let n = 0, gesamt = 0, versatz = 0;
for (let y0 = 0; y0 < B.height; y0 += H) {
  const h = Math.min(H, B.height - y0);
  let best = null;
  for (let dy = versatz - F; dy <= versatz + F; dy++) {
    let c = 0;
    for (let y = y0; y < y0 + h; y++) { const ya = y + dy; for (let x = 0; x < W; x++) c += (ya < 0 || ya >= A.height) ? 1 : (anders(ya, y, x) ? 1 : 0); if (best && c >= best.c) break; }
    if (!best || c < best.c) best = { dy, c };
  }
  versatz = best.dy;
  const nVor = n;
  for (let y = y0; y < y0 + h; y++) for (let x = 0; x < W; x++) {
    const ya = y + versatz, j = px(B, x, y), bad = verschieden(ya, y, x);
    const g = Math.round((B.data[j] + B.data[j + 1] + B.data[j + 2]) / 3 * 0.25 + 190);
    if (bad) { n++; D.data[j] = 230; D.data[j + 1] = 30; D.data[j + 2] = 60; } else { D.data[j] = D.data[j + 1] = D.data[j + 2] = g; }
    D.data[j + 3] = 255;
  }
  gesamt += h * W;
  zeilen.push({ y0, h, dy: versatz, n: n - nVor, aus: y0 + h + versatz > A.height });
}
fs.writeFileSync(out, PNG.sync.write(D));
const pct = n / gesamt * 100;
if (detail) for (const z of zeilen) console.log(`BANDE y=${String(z.y0).padStart(5)} dy=${String(z.dy).padStart(4)} ${(z.n / (z.h * W) * 100).toFixed(1).padStart(5)} % de la bande · ${(z.n / gesamt * 100).toFixed(2).padStart(5)} % du total${z.aus ? " · (au-delà de la maquette)" : ""}`);
console.log(`ECART_BANDES ${pct.toFixed(2)} % (${n}/${gesamt} px, bandes ${H} px recalées ±${F}${rayon ? `, --tolerance ${rayon}` : ""}, décalage final ${versatz} px) → ${out}`);
process.exit(pct < +seuil ? 0 : 1);
