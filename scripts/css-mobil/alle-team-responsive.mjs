// 07.11.2026 · team-3css (B.dispo) · contrôle rétroactif de « Alle Mitarbeiter » (team-alle-offen, B.k2) DANS l onglet Team :
// le vrai balisage (alle-markup.mjs) injecté dans .dt-tab-rahmen de l app réelle (dev, ?demo=dispo), 14 tailles.
// Contrôles : quer, aligne (même colonne que la messagerie), deborde, coupe, verdeckt et cible ≥ 32 px (champ, Senden, zurückziehen).
// Usage : node scripts/css-mobil/alle-team-responsive.mjs <url> <alle.html> <sortie.json>
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { readFileSync, writeFileSync } from "node:fs"; const require = createRequire(import.meta.url); const { chromium } = require("../lib/playwright-garde.mjs");
const HTML = readFileSync(process.argv[3], "utf8"); const BASIS = process.argv[2];
const G = [[320,568],[568,320],[360,640],[375,667],[667,375],[390,844],[844,390],[414,896],[896,414],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w,h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w<900, hasTouch: w<900 })).newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(1000);
  await p.getByText("Teamleiter", { exact: true }).first().click(); await p.waitForTimeout(2000);
  await p.evaluate(() => { const x = document.querySelector('.mobbar [data-view="showroom"]') || document.querySelector('[data-view="showroom"]'); x && x.click(); }); await p.waitForTimeout(1500);
  const R = await p.evaluate((html) => {
    const R = []; const r0 = document.querySelector(".dt-tab-rahmen"); if (!r0) return [{ art: "kein-rahmen" }];
    r0.insertAdjacentHTML("beforeend", html); const k = r0.querySelector(".alle-kanal"); const W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth });
    const kr = k.getBoundingClientRect(), rr = r0.getBoundingClientRect();
    if (Math.abs(kr.left - rr.left) > 1 || Math.abs(kr.right - rr.right) > 1) R.push({ art: "aligne", was: `${kr.left}..${kr.right} ≠ ${rr.left}..${rr.right}` });
    for (const e of k.querySelectorAll("*")) { const r = e.getBoundingClientRect(); if (r.width && (r.right > kr.right + 1 || r.left < kr.left - 1)) R.push({ art: "deborde", wo: e.className }); }
    const tw = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); for (let t = tw.nextNode(); t; t = tw.nextNode()) { if (!t.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(t); const q = g.getBoundingClientRect(); const pr = t.parentElement.getBoundingClientRect(); if (q.right > pr.right + 1 && getComputedStyle(t.parentElement).overflowX !== "visible") R.push({ art: "coupe", was: t.textContent.slice(0, 30) }); }
    for (const sel of [".chat-ta", ".sendbtn", ".linkbtn.del"]) { const e = k.querySelector(sel); e.scrollIntoView({ behavior: "instant", block: "center" }); const r = e.getBoundingClientRect(); const o = document.elementFromPoint(r.left + Math.min(12, r.width / 2), r.top + r.height / 2); if (!o || !(o === e || e.contains(o))) R.push({ art: "verdeckt", wo: sel, was: o ? o.className : "rien" }); if (r.height < 32) R.push({ art: "cible", wo: sel, was: Math.round(r.height) }); }
    return R; }, HTML);
  out.push({ w, h, R }); rot += R.length; await p.context().close();
}
await b.close(); writeFileSync(process.argv[4], JSON.stringify({ rot, out }, null, 1));
console.log(`Alle (Team) : ${G.length} tailles, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.w + "x" + e.h, JSON.stringify(e.R));
