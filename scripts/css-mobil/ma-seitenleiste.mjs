// ============================================================
//  08.11.2026 · MA-DESIGN-2c (A 16:37Z) — la barre latérale de la coque à la taille de dk-plan.png :
//   libellé 14 (maquette ≈ 14 CSS), pas entre rangées 44 (maquette ≈ 42 ; la cible --mx-ziel = 44 reste le plancher),
//   chaque rangée ≥ 44 de haut, aucun libellé rogné ; clair et sombre.
//  App réelle du serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 09.11 07:30) — jamais staging ni prod. 1285.
//  Usage : node scripts/css-mobil/ma-seitenleiste.mjs [url] [sortie.json] [--mutant]
//   --mutant : remet l'ancien dessin (gap 2, libellé hérité 16) → le relevé doit être rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const pos = process.argv.slice(2).filter((a) => !a.startsWith("--")); const MUTANT = process.argv.includes("--mutant");
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-seitenleiste.json";
const b = await chromium.launch(); const out = { mutant: MUTANT, themen: {} }; let rot = 0;
for (const thema of ["hell", "dunkel"]) {
  const p = await b.newPage({ viewport: { width: 1285, height: 900 }, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp .mx-side nav button", { timeout: 60000 });
  await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t === "dunkel" ? "dark" : "light"), thema);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-side nav{gap:2px!important}.maapp .mx-side nav button{font-size:16px!important}" });
  await p.waitForTimeout(1500);
  const r = await p.evaluate(() => [...document.querySelectorAll(".maapp .mx-side nav button")].map((e) => {
    const q = e.getBoundingClientRect(); const s = getComputedStyle(e);
    const rogne = [...e.querySelectorAll("span,b")].some((x) => x.scrollWidth > x.clientWidth + 1);
    return { text: e.textContent.trim(), top: Math.round(q.top * 10) / 10, h: Math.round(q.height * 10) / 10, fs: parseFloat(s.fontSize), rogne };
  }));
  const fehler = [];
  r.forEach((z, i) => {
    if (z.h < 44) fehler.push({ art: "ziel", text: z.text, h: z.h });
    if (z.fs !== 14) fehler.push({ art: "schrift", text: z.text, fs: z.fs });
    if (z.rogne) fehler.push({ art: "rogne", text: z.text });
    if (i > 0 && z.top - r[i - 1].top > 44.5) fehler.push({ art: "pas", text: z.text, pas: Math.round((z.top - r[i - 1].top) * 10) / 10 });
  });
  if (r.length < 6) fehler.push({ art: "anzahl", n: r.length });
  out.themen[thema] = { zeilen: r, fehler }; rot += fehler.length; await p.close();
}
await b.close(); out.rot = rot;
writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify({ mutant: MUTANT, rot })); process.exit(0);
