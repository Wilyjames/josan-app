// ============================================================
//  08.11.2026 · MA-DESIGN-2c (A 17:41Z) — le Plan au bureau sous 5 % contre dk-plan.png, au protocole de la porte
//  (scripts/portes.mjs, FIX-TEAM) : 1285 CSS × DPR 1374/1285, fenêtre = hauteur du PNG / DPR, horloge du Plan
//  (portes-geometrie.mjs UHR.Plan), capture scripts/maquette/captures/app-uhr.cjs, mesure ecart-bandes 120/60 --tolerance 3.
//  App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13) — jamais staging ni prod.
//  Usage : node scripts/css-mobil/ma-plan-bureau.mjs <dk-plan.png> [port=5173] [sortie.json] [--mutant]
//   --mutant : remet le dessin d'avant (colonnes 1,25 : 1, rangée d'actions flexible, marges 22 de la colonne détail,
//   « Route » bleu) par une feuille injectée → l'écart doit repasser au-dessus de 5 %.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync, mkdtempSync } from "node:fs"; import { spawnSync } from "node:child_process";
import os from "node:os"; import path from "node:path";
import { UHR, bureauGeometrie } from "../maquette/portes-geometrie.mjs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const REF = pos[0]; const PORT = pos[1] || "5173"; const AUS = pos[2] || "ma-plan-bureau.json";
if (!REF) { console.error("usage : node scripts/css-mobil/ma-plan-bureau.mjs <dk-plan.png> [port] [sortie.json] [--mutant]"); process.exit(2); }
const ALT = ".maapp:has(.mx-side) .mx-page.mx-q-plan{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)!important}"
  + ".maapp:has(.mx-side) .mx-q-plan .mx-sc-a{display:flex!important;gap:4px!important;padding:0 10px 10px 12px!important}"
  + ".maapp:has(.mx-side) .mx-q-plan .mx-sc-a .mx-sa{min-width:min-content!important;padding:0 1px!important;gap:3px!important}"
  + ".maapp:has(.mx-side) .mx-q-plan .mx-card>.mx-sd-in{padding:4px 22px 10px!important}"
  + ".maapp:has(.mx-side) .mx-q-plan .mx-sd-links.mx-q-links button{padding:8px!important;gap:6px!important}"
  + ".maapp a.mx-mini{color:rgb(0,0,238)!important}";
const geo = bureauGeometrie(REF); const tmp = mkdtempSync(path.join(os.tmpdir(), "plan-bureau-")); const png = path.join(tmp, "app.png");
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: geo.w, height: geo.h }, deviceScaleFactor: geo.dpr, timezoneId: "Europe/Berlin" });
await p.clock.setFixedTime(new Date(UHR.Plan.bureau.iso));
await p.goto(`http://localhost:${PORT}/?dev=ma&welt=palette&mid=ma-13`); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
if (MUTANT) await p.addStyleTag({ content: ALT });
await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab]").filter({ hasText: "Plan" }).first().click();
await p.waitForTimeout(5000); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1200);
const h = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.querySelector(".maapp").scrollHeight)); await p.setViewportSize({ width: geo.w, height: h }); await p.waitForTimeout(400);
const route = await p.evaluate(() => { const a = [...document.querySelectorAll(".maapp a.mx-mini")].find((x) => /Route/.test(x.textContent)); return a ? getComputedStyle(a).color : null; });
const spalten = await p.evaluate(() => [...document.querySelector(".maapp .mx-page.mx-q-plan").children].map((c) => Math.round(c.getBoundingClientRect().width)));
await p.screenshot({ path: png }); await b.close();
const r = spawnSync("node", ["scripts/maquette/ecart-bandes.cjs", REF, png, path.join(tmp, "d.png"), "5", "120", "60", "--tolerance", "3"], { encoding: "utf8" });
const m = /ECART_BANDES ([0-9.]+) %/.exec(r.stdout + r.stderr); const pct = m ? +m[1] : null;
const out = { mutant: MUTANT, protokoll: { w: geo.w, dpr: geo.dpr, h: geo.h, uhr: UHR.Plan.bureau.iso }, pct, spalten, route, rot: pct == null || pct >= 5 ? 1 : 0 };
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify(out)); process.exit(0);
