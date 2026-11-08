#!/usr/bin/env node
// ============================================================
//  08.11.2026 · LAUF 4 · B1 — CONTRÔLE DE LA CONVERSION BRUTE.
//  Même --konfig que maquette-umwandeln.mjs. Pour chaque vue : la maquette
//  (atteinte par ses clics) et le ROH (rendu statique, CSS préfixé seul) sont
//  capturés au même viewport — l'élément `wurzel` seul, des deux côtés —, puis
//  comparés pixel à pixel (tailles différentes : ROUGE).
//  Sortie : une ligne par vue ; EXIT=1 si une vue dépasse --toleranz (0 par défaut).
//  Ce n'est PAS la porte (maquette | app ?dev=ma) : c'est la preuve que la
//  conversion seule ne déforme rien.
//
//  node scripts/maquette/maquette-vergleich.mjs --konfig <json> [--bilder <dir>] [--toleranz <px>]
// ============================================================
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { PNG } = require("pngjs");
const { renderToStaticMarkup } = require("react-dom/server");
const { createElement } = require("react");

const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
if (!arg("--konfig")) { console.error("--konfig <fichier.json> manque"); process.exit(2); }
const K = JSON.parse(readFileSync(resolve(WURZEL, arg("--konfig")), "utf8"));
const [BREITE, HOEHE] = K.viewport || [390, 844];
const TOLERANZ = Number(arg("--toleranz") || 0);
const tmp = mkdtempSync(join(tmpdir(), "maquette-vgl-"));
const BILDER = arg("--bilder") ? resolve(arg("--bilder")) : tmp;
mkdirSync(BILDER, { recursive: true });

const maquette = join(tmp, K.quelle.pfad.split("/").pop());
writeFileSync(maquette, execFileSync("git", ["show", `${K.quelle.ref}:${K.quelle.pfad}`], { cwd: WURZEL, maxBuffer: 64 << 20 }));
// Les <link> de police de la maquette, repris tels quels pour le rendu du ROH.
const links = (readFileSync(maquette, "utf8").match(/<link[^>]+fonts\.googleapis[^>]*>/g) || []).join("");
const css = readFileSync(join(WURZEL, K.ziel, K.css), "utf8");

function differenz(a, b) {
  const A = PNG.sync.read(readFileSync(a)), B = PNG.sync.read(readFileSync(b));
  if (A.width !== B.width || A.height !== B.height) return { d: Infinity, n: A.width * A.height };
  let d = 0;
  for (let i = 0; i < A.data.length; i += 4)
    if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) > 30) d++;
  return { d, n: A.width * A.height };
}

const vite = await createServer({ root: WURZEL, server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const b = await chromium.launch();
let rot = 0;
try {
  for (const v of K.vues) {
    const p = await b.newPage({ viewport: { width: BREITE, height: HOEHE } });
    await p.goto("file://" + maquette + (K.hash || ""));
    await p.waitForSelector(K.warte || K.wurzel);
    for (const k of v.klicks) { await p.click(k); await p.waitForTimeout(150); }
    await p.evaluate(() => document.fonts.ready);
    const bm = join(BILDER, `maquette-${v.name}.png`); await p.locator(K.wurzel).first().screenshot({ path: bm });

    const Roh = (await vite.ssrLoadModule(`/${K.ziel}/roh/${v.name}.roh.jsx`)).default;
    const html = `<!doctype html><html><head><meta charset=utf8>${links}<style>body{margin:0}</style><style>${css}</style></head><body>${renderToStaticMarkup(createElement(Roh))}</body></html>`;
    const f = join(tmp, `roh-${v.name}.html`); writeFileSync(f, html);
    await p.goto("file://" + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    const br = join(BILDER, `roh-${v.name}.png`); await p.locator(K.wurzel).first().screenshot({ path: br });
    await p.close();

    const { d, n } = differenz(bm, br);
    if (d > TOLERANZ) rot++;
    console.log(`${d > TOLERANZ ? "ROUGE" : "vert "} ${v.name} : ${d} px d'écart / ${n}`);
  }
} finally { await b.close(); await vite.close(); }
process.exit(rot ? 1 : 0);
