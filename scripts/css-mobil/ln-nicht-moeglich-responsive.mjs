// 07.11.2026 · ln-grund-angleich (B.dispo) · « nicht möglich » du Sakra (m-L3) aux 8 tailles, sur la page scripts/css-mobil/ln-sonde.html (dev `npx vite`).
// Contrôles : quer, hors-ecran, coupe ; compte les Schichten listées (prod 52b8e99e5 : 12, lot : 8 — horizon 7 jours).
// Usage : node scripts/css-mobil/ln-nicht-moeglich-responsive.mjs <url> <sortie.json>
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs"; const require = createRequire(import.meta.url); const { chromium } = require("../lib/playwright-garde.mjs");
const G = [[320, 640], [375, 812], [414, 896], [768, 1024], [1024, 768], [1440, 900], [568, 320], [844, 390]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fehler = []; p.on("pageerror", (e) => fehler.push(e.message));
  await p.goto(process.argv[2] + "/scripts/css-mobil/ln-sonde.html", { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
  const R = await p.evaluate(() => {
    const R = []; const W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth });
    const nm = [...document.querySelectorAll(".kf-gruppe-h")].find((e) => /Nicht möglich/.test(e.textContent));
    if (!nm) R.push({ art: "kein-nicht-moeglich" });
    const box = nm ? nm.parentElement : document.body;
    for (const e of box.querySelectorAll("*")) { const r = e.getBoundingClientRect(); if (r.width > 2 && (r.right > W + 1 || r.left < -1)) R.push({ art: "hors-ecran", wo: e.className, was: Math.round(r.right) }); const cs = getComputedStyle(e);
      if (cs.textOverflow === "ellipsis" || cs.overflowX === "hidden") { const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let t = tw.nextNode(); t; t = tw.nextNode()) { if (!t.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(t); const q = g.getBoundingClientRect(); if (q.width && q.right > r.right + 1) { R.push({ art: "coupe", was: t.textContent.slice(0, 30) }); break; } } } }
    return { R, zeilen: nm ? (nm.textContent.match(/(\d+) Schicht/) || [])[1] : null };
  });
  if (fehler.length) R.R.push({ art: "pageerror", was: fehler[0].slice(0, 80) });
  out.push({ w, h, ...R }); rot += R.R.length; await p.context().close();
}
await b.close(); writeFileSync(process.argv[3], JSON.stringify({ rot, out }, null, 1));
console.log(`LN Sakra « nicht möglich » : ${G.length} tailles, ${rot} rouge(s)`); for (const e of out) console.log(e.w + "x" + e.h, "zeilen=" + e.zeilen, e.R.length ? JSON.stringify(e.R).slice(0, 300) : "");
