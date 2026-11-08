#!/usr/bin/env node
// ============================================================
//  B1-r4 · ecart-bandes.cjs (scripts/maquette, outil commun, NON modifié) + un MASQUE : héros et pastilles SEULEMENT
//  (consigne de B). Même mesure par ailleurs (bandes recalées, --tolerance). Une paire de pixels est sortie du compte
//  (ni écart ni total) si le pixel de l'app est dans une zone de --maske-b (JSON [[x0,y0,x1,y1]…], px de l'image,
//  relevé par coque-team.cjs RECTS=…), ou le pixel de la maquette dans sa zone propre, trouvée sur l'image :
//    · héros = boîte des pixels vert sombre (R<20, 70<G<150) des rangées qui en ont ≥ 40 ;
//    · pastilles = composantes connexes de vert de statut (|px−(24,168,96)| ≤ 26 ou |px−(32,208,96)| ≤ 26 par canal),
//      10–60 px, à peu près rondes (rapport 0,6–1,7) et pleines (≥ 50 %) — ni texte, ni bouton « Anträge & Belege ».
//  Sortie « ECART_BANDES_MASKE x % (… px masqués) ». Usage : comme ecart-bandes.cjs + --maske-b <rects.json> [--maske-png <aus.png>]
// ============================================================
const fs = require("fs");
const { PNG } = require("pngjs");
const args = process.argv.slice(2);
let rayon = 0;
const ti = args.indexOf("--tolerance");
if (ti >= 0) { rayon = Math.max(0, parseInt(args[ti + 1], 10) || 0); args.splice(ti, 2); }
const mi = args.indexOf("--maske-b"); let rectsB = [];
if (mi >= 0) { rectsB = JSON.parse(fs.readFileSync(args[mi + 1], "utf8")); args.splice(mi, 2); }
const pi = args.indexOf("--maske-png"); let maskePng = null;
if (pi >= 0) { maskePng = args[pi + 1]; args.splice(pi, 2); }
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
// masque de la maquette, sur l'image d'origine, puis à l'échelle (une case masquée si un de ses pixels l'est)
const MA0 = new Uint8Array(A0.width * A0.height);
{ const P = (x, y) => (y * A0.width + x) * 4, d = A0.data; let y0 = -1, y1 = -1, x0 = A0.width, x1 = -1;
  for (let y = 0; y < A0.height; y++) { let n = 0, a = A0.width, b = -1;
    for (let x = 0; x < A0.width; x++) { const i = P(x, y); if (d[i] < 20 && d[i + 1] > 70 && d[i + 1] < 150) { n++; if (x < a) a = x; b = x; } }
    if (n >= 40) { if (y0 < 0) y0 = y; y1 = y; if (a < x0) x0 = a; if (b > x1) x1 = b; } }
  if (y0 >= 0) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) MA0[y * A0.width + x] = 1;
  const gr = (i) => [[24, 168, 96], [32, 208, 96]].some((c) => Math.abs(d[i] - c[0]) <= 26 && Math.abs(d[i + 1] - c[1]) <= 26 && Math.abs(d[i + 2] - c[2]) <= 26);
  const seen = new Uint8Array(A0.width * A0.height);
  for (let y = 0; y < A0.height; y++) for (let x = 0; x < A0.width; x++) { const k = y * A0.width + x; if (seen[k] || !gr(k * 4)) continue;
    const st = [k], comp = []; seen[k] = 1; let a = x, b = x, c = y, e = y;
    while (st.length) { const q = st.pop(); comp.push(q); const qx = q % A0.width, qy = (q - qx) / A0.width;
      if (qx < a) a = qx; if (qx > b) b = qx; if (qy < c) c = qy; if (qy > e) e = qy;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= A0.width || ny >= A0.height) continue;
        const nk = ny * A0.width + nx; if (!seen[nk] && gr(nk * 4)) { seen[nk] = 1; st.push(nk); } } }
    const w = b - a + 1, h = e - c + 1;
    if (w >= 10 && h >= 10 && w <= 60 && h <= 60 && w / h >= 0.6 && w / h <= 1.7 && comp.length >= 0.5 * w * h)
      for (let yy = Math.max(0, c - 2); yy <= Math.min(A0.height - 1, e + 2); yy++) for (let xx = Math.max(0, a - 2); xx <= Math.min(A0.width - 1, b + 2); xx++) MA0[yy * A0.width + xx] = 1; } }
const MA = new Uint8Array(B.width * AH);
for (let y = 0; y < AH; y++) for (let x = 0; x < B.width; x++) {
  const x0 = Math.floor(x * k), x1 = Math.max(x0 + 1, Math.floor((x + 1) * k)), y0 = Math.floor(y * k), y1 = Math.max(y0 + 1, Math.floor((y + 1) * k));
  for (let yy = y0; yy < y1 && yy < A0.height && !MA[y * B.width + x]; yy++) for (let xx = x0; xx < x1 && xx < A0.width; xx++) if (MA0[yy * A0.width + xx]) { MA[y * B.width + x] = 1; break; } }
const MB = new Uint8Array(B.width * B.height);
for (const [x0, y0, x1, y1] of rectsB) for (let y = Math.max(0, y0); y < Math.min(B.height, y1); y++) for (let x = Math.max(0, x0); x < Math.min(B.width, x1); x++) MB[y * B.width + x] = 1;
let maskiert = 0;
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
  for (let y = y0; y < y0 + h; y++) for (let x = 0; x < W; x++) {
    const ya = y + versatz, j = px(B, x, y);
    if (MB[y * W + x] || (ya >= 0 && ya < AH && MA[ya * W + x])) { maskiert++; D.data[j] = 60; D.data[j + 1] = 120; D.data[j + 2] = 230; D.data[j + 3] = 255; continue; }
    const bad = verschieden(ya, y, x);
    const g = Math.round((B.data[j] + B.data[j + 1] + B.data[j + 2]) / 3 * 0.25 + 190);
    if (bad) { n++; D.data[j] = 230; D.data[j + 1] = 30; D.data[j + 2] = 60; } else { D.data[j] = D.data[j + 1] = D.data[j + 2] = g; }
    D.data[j + 3] = 255;
  }
  gesamt += h * W;
}
fs.writeFileSync(out, PNG.sync.write(D));
if (maskePng) { const M = new PNG({ width: W, height: AH }); for (let i = 0; i < W * AH; i++) { const v = MA[i] ? 255 : 0; M.data[i * 4] = v; M.data[i * 4 + 1] = v; M.data[i * 4 + 2] = v; M.data[i * 4 + 3] = 255; } fs.writeFileSync(maskePng, PNG.sync.write(M)); }
gesamt -= maskiert;
const pct = n / gesamt * 100;
console.log(`ECART_BANDES_MASKE ${pct.toFixed(2)} % (${n}/${gesamt} px, ${maskiert} px masqués (héros + pastilles), bandes ${H} px recalées ±${F}${rayon ? `, --tolerance ${rayon}` : ""}, décalage final ${versatz} px) → ${out}`);
process.exit(pct < +seuil ? 0 : 1);
