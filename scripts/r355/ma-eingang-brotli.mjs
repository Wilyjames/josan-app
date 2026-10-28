#!/usr/bin/env node
// ============================================================
//  R3.5.5 · K3-MA (28.10.2026, Auftrag Koordinator #20 6481274498) —
//  BYTE-BUDGET DES MA-EINGANGSBÜNDELS, IN BROTLI (Prod liefert Brotli, nicht gz).
//
//  Liest einen fertigen Build (dist/), keinen Browser : vom Einstieg
//  (index.html → assets/index-*.js) folgt die Bank den STATISCHEN Importen
//  (import … from "./x.js", import "./x.js", export … from "./x.js") ;
//  dynamische import("./x.js") lädt der MA erst später. Der MA lädt vor
//  « bedienbar » :
//    · ma_schlank aus : Einstieg + App-Chunk (AuthGate rendert App) ;
//    · ma_schlank an  : Einstieg + MaSchlank-Chunk (src/ma/MaSchlank.jsx).
//  Jede Datei wird mit Brotli Qualität 11 gemessen (wie die Auslieferung).
//
//  Rot, wenn die Summe das Budget übersteigt ODER (an) der Chunk `geteilt`
//  im Bündel liegt (vite.config.js Gruppe `geteilt` : 4,6 MB roh).
//  Budget 250 KB br : Start-Chunk ≈ 200 KB br, Spielraum ≈ 50 KB für die Schale.
//
//    node scripts/r355/ma-eingang-brotli.mjs [--dist dist] [--ma-schlank an|aus] [--budget-kb 250]
//  Ausgang 0 = grün ; 1 = rot ; 2 = Bank kaputt (kein Build, Chunk fehlt).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", "dist"));
const MA_SCHLANK = arg("ma-schlank", "an") === "aus" ? "aus" : "an";
const BUDGET_KB = Number(arg("budget-kb", 250));
const kaputt = (w) => { console.error("BANK KAPUTT: " + w); process.exit(2); };

const html = fs.existsSync(path.join(DIST, "index.html")) ? fs.readFileSync(path.join(DIST, "index.html"), "utf8") : kaputt(`kein ${DIST}/index.html (vite build ?)`);
const einstieg = /<script[^>]*type="module"[^>]*src="\/assets\/([^"]+\.js)"/.exec(html)?.[1] || kaputt("kein Modul-Einstieg in index.html");
const ASSETS = path.join(DIST, "assets");
const dateien = fs.readdirSync(ASSETS);
const ziel = MA_SCHLANK === "an" ? "MaSchlank-" : "App-";
const zweit = dateien.find((f) => f.startsWith(ziel) && f.endsWith(".js")) || kaputt(`kein Chunk ${ziel}*.js in ${ASSETS}`);

const STATISCH = /\b(?:import|export)\s*(?:[\w$\s{},*]*?\s*from\s*)?"\.\/([\w.-]+\.js)"/g;
const bündel = new Set();
const stapel = [einstieg, zweit];
while (stapel.length) {
  const f = stapel.pop();
  if (bündel.has(f)) continue;
  const p = path.join(ASSETS, f);
  if (!fs.existsSync(p)) kaputt(`Import ${f} fehlt in ${ASSETS}`);
  bündel.add(f);
  for (const m of fs.readFileSync(p, "utf8").matchAll(STATISCH)) stapel.push(m[1]);
}

const br = (f) => zlib.brotliCompressSync(fs.readFileSync(path.join(ASSETS, f)), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
const zeilen = [...bündel].map((f) => [f, br(f)]).sort((a, b) => b[1] - a[1]);
const summe = zeilen.reduce((a, [, n]) => a + n, 0) / 1024;
for (const [f, n] of zeilen) console.log(`  ${(n / 1024).toFixed(1).padStart(8)} KB br  ${f}`);
console.log(`[ma_schlank ${MA_SCHLANK}] MA-Eingang ${zeilen.length} Dateien, ${summe.toFixed(1)} KB br (Budget ${BUDGET_KB})`);

const rot = [];
if (summe > BUDGET_KB) rot.push(`${summe.toFixed(1)} KB br > Budget ${BUDGET_KB} KB`);
if (MA_SCHLANK === "an" && zeilen.some(([f]) => f.startsWith("geteilt-"))) rot.push("Chunk geteilt im MA-Eingang");
if (rot.length) { console.error("ROT: " + rot.join(" ; ")); process.exit(1); }
console.log("GRÜN: MA-Eingang innerhalb Brotli-Budget, ohne geteilt.");
