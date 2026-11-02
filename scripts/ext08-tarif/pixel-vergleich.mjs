#!/usr/bin/env node
// EXT-08 · Pixel-Vergleich vorher/nachher der Bildschirmfotos aus matrix-bank.mjs.
//   node scripts/ext08-tarif/pixel-vergleich.mjs <vorher-dir> <nachher-dir> [--breite 1440]
// Gibt je Bild die Zahl der abweichenden Pixel (Toleranz 8/255 je Kanal) und deren Rahmen aus.
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";

const [A, B] = process.argv.slice(2);
const i = process.argv.indexOf("--breite");
const breite = i < 0 ? "1440" : process.argv[i + 1];
const lesen = (f) => PNG.sync.read(fs.readFileSync(f));
for (const f of fs.readdirSync(A).filter((x) => x.endsWith(".png") && (x.includes(`-${breite}-`) || x.startsWith("tabelle-"))).sort()) {
  if (!fs.existsSync(path.join(B, f))) { console.log(f, "fehlt nachher"); continue; }
  const a = lesen(path.join(A, f)); const b = lesen(path.join(B, f));
  if (a.width !== b.width || a.height !== b.height) { console.log(f, "Größe verschieden"); continue; }
  let n = 0; let x0 = 1e9; let y0 = 1e9; let x1 = -1; let y1 = -1;
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    const k = (y * a.width + x) * 4;
    if (Math.abs(a.data[k] - b.data[k]) > 8 || Math.abs(a.data[k + 1] - b.data[k + 1]) > 8 || Math.abs(a.data[k + 2] - b.data[k + 2]) > 8) {
      n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  }
  console.log(f.padEnd(34), String(n).padStart(7), "px", n ? `Rahmen ${x0},${y0}–${x1},${y1}` : "identisch");
}
