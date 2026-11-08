// ============================================================
//  08.11.2026 · MA-DESIGN-2c (A 17:41Z) — Stunden au bureau sous 5 % contre dk-stunden.png (A 18:21Z ; porte 5,15 % brut), au protocole de la porte
//  (scripts/portes.mjs, FIX-TEAM) : 1285 CSS × DPR 1374/1285, fenêtre = hauteur du PNG / DPR, horloge de Stunden
//  (portes-geometrie.mjs UHR.Stunden.bureau), capture scripts/maquette/captures/app-uhr.cjs, mesure ecart-bandes 120/60 --tolerance 3.
//  App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13) — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-stunden-bureau.mjs <dk-stunden.png> [port=5173] [sortie.json] [--mutant]
//   --mutant : remet le dessin d'avant (« 31:55 » en 5xl, tuiles du haut au libellé réduit de 390) par une feuille
//   injectée → l'écart doit remonter.
// ============================================================
import { createRequire } from "node:module"; import { writeFileSync, mkdtempSync } from "node:fs"; import { spawnSync } from "node:child_process";
import os from "node:os"; import path from "node:path";
import { UHR, bureauGeometrie } from "../maquette/portes-geometrie.mjs";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const REF = pos[0]; const PORT = pos[1] || "5173"; const AUS = pos[2] || "ma-stunden-bureau.json";
if (!REF) { console.error("usage : node scripts/css-mobil/ma-stunden-bureau.mjs <dk-stunden.png> [port] [sortie.json] [--mutant]"); process.exit(2); }
const ALT = ".maapp:has(.mx-side) .mx-q-stunden .mx-hero.mx-sh2 h2{font-size:var(--mx-fs-5xl)!important}"
  + ".maapp:has(.mx-side) .mx-q-stunden .mx-kpi.mx-kpi.mx-kpi small{font-size:var(--mx-fs-3xs)!important;letter-spacing:0!important}"
  + ".maapp:has(.mx-side) .mx-q-stunden .mx-kpi.mx-kpi{padding:12px 10px 11px!important;gap:2px!important}"
  + ".maapp:has(.mx-side) .mx-q-stunden .mx-kpi span{font-size:var(--mx-fs-xs)!important;line-height:1.3!important}";
const geo = bureauGeometrie(REF); const tmp = mkdtempSync(path.join(os.tmpdir(), "plan-bureau-")); const png = path.join(tmp, "app.png");
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: geo.w, height: geo.h }, deviceScaleFactor: geo.dpr, timezoneId: "Europe/Berlin" });
await p.clock.setFixedTime(new Date(UHR.Stunden.bureau.iso));
await p.goto(`http://localhost:${PORT}/?dev=ma&welt=palette&mid=ma-13`); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
if (MUTANT) await p.addStyleTag({ content: ALT });
await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab]").filter({ hasText: "Stunden" }).first().click();
await p.waitForTimeout(5000); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
const h = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.querySelector(".maapp").scrollHeight)); await p.setViewportSize({ width: geo.w, height: h }); await p.waitForTimeout(400);
const masse = await p.evaluate(() => ({ zahl: Math.round(document.querySelector(".maapp .mx-q-stunden .mx-hero.mx-sh2 h2").getBoundingClientRect().height),
  kacheln: [...document.querySelectorAll(".maapp .mx-q-stunden .mx-kpi")].map((k) => Math.round(k.getBoundingClientRect().height)),
  rogne: [...document.querySelectorAll(".maapp .mx-q-stunden .mx-kpi *")].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === "hidden") }));
await p.screenshot({ path: png }); await b.close();
const r = spawnSync("node", ["scripts/maquette/ecart-bandes.cjs", REF, png, path.join(tmp, "d.png"), "5", "120", "60", "--tolerance", "3"], { encoding: "utf8" });
const m = /ECART_BANDES ([0-9.]+) %/.exec(r.stdout + r.stderr); const pct = m ? +m[1] : null;
const out = { mutant: MUTANT, protokoll: { w: geo.w, dpr: geo.dpr, h: geo.h, uhr: UHR.Stunden.bureau.iso }, pct, masse, rot: pct == null || pct >= 5 ? 1 : 0 };
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify(out)); process.exit(0);
