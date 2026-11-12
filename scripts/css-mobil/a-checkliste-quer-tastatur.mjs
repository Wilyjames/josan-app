// 08.11.2026 · CSS-MOBILE-A (LAUF 4) · les feuilles de la phase C (.phc-voile), téléphone couché, clavier sorti.
// Mesure d'avant (Baustellen-Postfach › « Checkliste », 568×320 → 568×144) : l'en-tête collé .ckl-kopf (0–69 px)
// et le pied collé .ckl-akt (75–144 px) ne laissent que 6 px de contenu ; une ligne du tableau amenée dans la
// vue reste cachée sous l'un ou l'autre.
// Le banc : focus dans le premier champ, le clavier sort (45 % de la hauteur), puis
//  ① la première ligne de chaque tableau de la Checkliste, amenée dans la vue, est visible et libre ;
//  ② le dernier geste du pied, amené dans la vue, est visible et libre.
// Usage : node scripts/css-mobil/a-checkliste-quer-tastatur.mjs <url-dev-local> <sortie.json>   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const [BASIS, AUS] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS || "")) { console.error("dev local seulement"); process.exit(2); }
const b = await chromium.launch(); const out = []; let rot = 0; let gemessen = 0;
for (const [w, h] of [[568, 320], [844, 390]]) for (const thema of ["hell", "dunkel"]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, colorScheme: thema === "dunkel" ? "dark" : "light" });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(600);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(2200);
  await p.evaluate((t) => { document.documentElement.dataset.theme = t === "dunkel" ? "dark" : "light"; }, thema);
  await p.evaluate(() => document.querySelector('.side-nav [data-view="postfach"]').click()); await p.waitForTimeout(700);
  await p.locator(".shell .main button", { hasText: "Checkliste" }).first().click(); await p.waitForTimeout(700);
  if (!(await p.evaluate(() => !!document.querySelector(".phc-voile .ckl")))) { out.push({ w, h, thema, fall: "ouverture", zu: ["la Checkliste ne s'ouvre pas"] }); rot++; await ctx.close(); continue; }
  await p.evaluate(() => { const f = document.querySelector(".phc-voile input:not([type=checkbox]):not([type=radio]),.phc-voile textarea"); if (f) f.focus(); });
  await p.setViewportSize({ width: w, height: Math.round(h * 0.45) }); await p.waitForTimeout(400);
  const m = await p.evaluate(() => {
    const R = [];
    const frei = (e, fall) => {
      e.scrollIntoView({ block: "nearest", behavior: "instant" });
      const r = e.getBoundingClientRect(); const x = r.left + Math.min(12, r.width / 2);
      const zu = [r.top + 3, r.top + r.height / 2, r.bottom - 3].map((y) => { const o = document.elementFromPoint(x, y); return o && (o === e || e.contains(o)) ? null : (o ? String(o.className || o.tagName) : "hors écran"); }).filter(Boolean);
      if (zu.length) R.push({ fall, text: e.textContent.trim().slice(0, 30), top: Math.round(r.top), bottom: Math.round(r.bottom), H: innerHeight, zu });
    };
    const zeilen = [...document.querySelectorAll(".phc-voile .ckl tbody>tr:first-child")];
    for (const z of zeilen) frei(z, "ligne");
    const knopf = [...document.querySelectorAll(".phc-voile .ckl-akt button")].pop();
    if (knopf) frei(knopf, "pied"); else R.push({ fall: "pied", zu: ["pas de pied"] });
    return { R, n: zeilen.length + 1 };
  });
  gemessen += m.n;
  for (const e of m.R) { out.push({ w, h, thema, ...e }); rot++; }
  await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ rot, gemessen, out }, null, 1));
console.log(`a-checkliste-quer-tastatur : ${rot} rouge(s) sur ${gemessen} mesure(s)`); for (const e of out.slice(0, 6)) console.log(JSON.stringify(e));
process.exit(rot ? 1 : 0);
