// ============================================================
//  08.11.2026 · B.c1-h · C.rel-css C1 — cibles tactiles du Profil (MA-C1), largeur ET hauteur ≥ 44 px (--mx-ziel).
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5179`, ?dev=ma&welt=palette) — jamais prod ni staging.
//  Cibles : « Schrift kleiner » / « Schrift größer » (44×44, écart > 0 entre eux) et les cases de jour de la Verfügbarkeit
//  (.mx-vd : ≥ 44×44 partout).
//  Verfügbarkeit : TOUTES les cases ≥ 44×44 à toutes les tailles ; sous 390 px la grille passe en 4 + 3 (décision B) : ordre Mo→So, rien de coupé.
//  Mutant (--mutant-raster) : 7 colonnes forcées à 320 → ROUGE.  Mutant (--mutant) : une règle injectée ramène « Schrift größer » à 34×34 → le banc doit sortir ROUGE.
//  Usage : node scripts/css-mobil/ma-c1-tap.mjs [url] [--mutant | --mutant-raster]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv.find((a) => a.startsWith("http")) || "http://localhost:5179"; const MUT = process.argv.includes("--mutant");
const Z = 44; const G = [[320, 568], [360, 740], [389, 844], [390, 844], [414, 896], [768, 1024], [1024, 768], [1100, 800], [1150, 800], [1280, 800], [1440, 900]];
const RASTER = process.argv.includes("--mutant-raster");
const b = await chromium.launch(); let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const [w, h] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: thema === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage(); const R = [];
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));   // un lundi : la 1re semaine lit Mo Di Mi Do / Fr Sa So
  await p.goto(BASIS + "/ma/heute?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const av = p.locator(".mx-avb"); if (await av.first().isVisible()) { await av.first().click(); await p.waitForTimeout(500); await p.locator(".mx-sheet.on button").filter({ hasText: /Profil/ }).first().click(); }
  else { await p.locator('[data-anker="ma-tab-profil"]').first().click(); await p.waitForTimeout(500); await p.locator("button").filter({ hasText: /^MProfil$/ }).first().click(); }
  await p.waitForSelector(".mx-prof-page"); await p.waitForTimeout(800);
  if (RASTER) await p.addStyleTag({ content: ".maapp .mx-prof-page .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))!important}.maapp .mx-prof-page .mx-vgrid>.mx-vd{grid-column-start:auto!important}" });
  if (MUT) await p.addStyleTag({ content: '.maapp .mx-prof-page .mx-seg button[aria-label="Schrift größer"]{min-width:0!important;min-height:0!important;width:34px!important;height:34px!important}' });
  const m = await p.evaluate((Z) => {
    const R = []; const q = (e) => e.getBoundingClientRect();
    const k = document.querySelector('.mx-prof-page button[aria-label="Schrift kleiner"]'), g = document.querySelector('.mx-prof-page button[aria-label="Schrift größer"]');
    for (const [n, e] of [["Schrift kleiner", k], ["Schrift größer", g]]) { const r = q(e); if (r.width < Z - 0.01 || r.height < Z - 0.01) R.push({ art: "schrift-klein", was: `${n} ${r.width.toFixed(2)}×${r.height.toFixed(2)}` }); }
    if (q(g).left - q(k).right < 1) R.push({ art: "schrift-beruehrt", was: (q(g).left - q(k).right).toFixed(2) });
    const grid = document.querySelector(".mx-prof-page .mx-vgrid"), gr = q(grid), gw = gr.width, vd = [...grid.querySelectorAll(".mx-vd")];
    const minW = Math.min(...vd.map((e) => q(e).width)), minH = Math.min(...vd.map((e) => q(e).height));
    if (minW < Z - 0.01) R.push({ art: "tag-breite", was: minW.toFixed(2) });
    if (minH < Z - 0.01) R.push({ art: "tag-hoehe", was: minH.toFixed(2) });
    const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
    vd.forEach((e, i) => { const r = q(e); if (r.left < gr.left - 0.5 || r.right > gr.right + 0.5) R.push({ art: "tag-geschnitten", was: i + ": " + r.left.toFixed(1) + ".." + r.right.toFixed(1) + " / " + gr.left.toFixed(1) + ".." + gr.right.toFixed(1) });
      if (e.querySelector("b").scrollWidth > e.clientWidth + 1) R.push({ art: "tag-datum-geschnitten", was: String(i) });
      if (e.querySelector("small").textContent.trim() !== WT[(WT.indexOf(vd[0].querySelector("small").textContent.trim()) + i) % 7]) R.push({ art: "tag-reihenfolge", was: i + " " + e.querySelector("small").textContent.trim() }); });
    const zeilen = vd.map((e) => Math.round(q(e).top)); const lese = vd.every((e, i) => i === 0 || zeilen[i] > zeilen[i - 1] || (zeilen[i] === zeilen[i - 1] && q(e).left > q(vd[i - 1]).left));
    if (!lese) R.push({ art: "tag-lesefolge", was: "ordre visuel ≠ ordre DOM" });
    const spalten = new Set(vd.map((e) => Math.round(q(e).left))).size, rangs = new Set(zeilen).size; const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    if (!(gap > 0)) R.push({ art: "tag-abstand", was: String(gap) });
    const noetig = 7 * Z + 6 * gap, passt = spalten;
    return { R, grid: +gw.toFixed(1), noetig: +noetig.toFixed(1), passt: spalten, rangs, minW: +minW.toFixed(2), minH: +minH.toFixed(2), kg: [q(k).width, q(k).height, q(g).width, q(g).height].map((x) => +x.toFixed(2)) };
  }, Z);
  R.push(...m.R); rot += R.length;
  console.log(thema, w, `schrift[k ${m.kg[0]}×${m.kg[1]} g ${m.kg[2]}×${m.kg[3]}] tag ${m.minW}×${m.minH} grille ${m.grid} / 7×44+gaps = ${m.noetig} → ${m.passt} colonnes × ${m.rangs} rangées`, R.length ? JSON.stringify(R) : "");
  await ctx.close();
}
await b.close(); console.log(`ma-c1-tap${MUT ? " MUTANT" : ""}${RASTER ? " MUTANT-RASTER" : ""} : ${rot} rouge(s)`); process.exit(rot ? 1 : 0);
