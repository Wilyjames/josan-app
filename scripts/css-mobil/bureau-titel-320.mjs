// 08.11.2026 · B.css-mobile (LAUF 4) · le titre de l en-tete (.mainbar-t) n est jamais coupe : tout le texte tient
// dans sa boite (scrollWidth <= clientWidth, deux lignes au plus), sur chaque vue du menu du master, a 320 et 360 px.
// Sous 360 px la loupe se replie (decision B, 08.11) : le banc garde aussi la Suche du tiroir (presente, libre, >= 44 px).
// Mesure d avant : « Lohnabrechnungen » 134 px dans 104 px, coupe net a « Lohnabrechnur ».
// Usage : node scripts/css-mobil/bureau-titel-320.mjs <url-dev-local> <sortie.json>   — sortie 1 si un rouge.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const [BASIS, AUS] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS || "")) { console.error("dev local seulement"); process.exit(2); }
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of [[320, 568], [360, 640]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })).newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(800);
  await p.getByText("Administrator", { exact: true }).first().click(); await p.waitForTimeout(2500);
  const vues = await p.evaluate(() => [...new Set([...document.querySelectorAll(".side-nav [data-view]")].map((e) => e.dataset.view))]);
  for (const v of vues) {
    await p.evaluate((v) => document.querySelector(`.side-nav [data-view="${v}"]`).click(), v); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const e = document.querySelector(".mainbar-t"); if (!e) return null; const lh = parseFloat(getComputedStyle(e).lineHeight) || 18;
      return { t: e.textContent.trim(), sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight, zeilen: Math.round(e.scrollHeight / lh) }; });
    if (r && (r.sw > r.cw + 1 || r.sh > r.ch + 1)) { out.push({ w, v, ...r }); rot++; }
  }
  if (w < 360) { // la loupe repliee sous 360 px : la recherche doit rester au tiroir, atteignable au doigt
    const lupe = await p.evaluate(() => { const l = document.querySelector(".mainbar-tools>.nbell-wrap+.mbt"); return l ? getComputedStyle(l).display : "absent"; });
    if (lupe !== "none") { out.push({ w, v: "loupe", t: "loupe encore dans la barre : " + lupe }); rot++; }
    await p.locator(".burger").first().tap(); await p.waitForTimeout(800);
    const s = await p.evaluate(() => { const e = document.querySelector(".side .side-suche"); if (!e) return null; const r = e.getBoundingClientRect(); const o = document.elementFromPoint(r.left + 10, r.top + r.height / 2); return { h: r.height, frei: o === e || e.contains(o) }; });
    if (!s || s.h < 44 || !s.frei) { out.push({ w, v: "tiroir", t: "Suche absente, cachee ou sous 44 px", ...s }); rot++; }
  }
  await p.context().close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ rot, out }, null, 1));
console.log(`bureau-titel-320 : ${rot} titre(s) coupe(s)`); for (const e of out.slice(0, 8)) console.log(`${e.w} ${e.v} « ${e.t} » ${e.sw}/${e.cw}px ${e.sh}/${e.ch}px`);
process.exit(rot ? 1 : 0);
