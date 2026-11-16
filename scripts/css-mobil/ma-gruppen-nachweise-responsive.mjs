// 07.11.2026 · ma-gruppen-nachweis (B.dispo, ghbb) · « Unterweisungen im Team-Chat (Lesebestätigung) » dans MaProfil, app réelle (dev `npx vite`, ?demo=ma, données démo ERFUNDEN ; jamais prod/staging), 14 tailles.
// Contrôles : quer, hors-écran, aligné sur la carte voisine, rien ne déborde, premier sous le doigt (le toast passager de la démo est fermé par son ×).
// Usage : node scripts/css-mobil/ma-gruppen-nachweise-responsive.mjs <url> <sortie.json> [images]
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs"; const require = createRequire(import.meta.url); const { chromium } = require("../lib/playwright-garde.mjs");
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  await p.goto(process.argv[2] + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  await p.evaluate(() => { history.pushState({}, "", "/ma/profil" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); }); await p.waitForTimeout(1500);
  // le toast « Neue Benachrichtigung » de la démo : on le ferme comme un utilisateur (×), il est passager
  for (const x of await p.locator(".nbell-ruf .nbell-ruf-x").all()) await x.click({ timeout: 1000 }).catch(() => {});
  await p.waitForTimeout(400);
  const R = await p.evaluate(() => {
    const R = []; const W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth });
    const k = document.querySelector('[data-anker="profil.gruppen-nachweise"]');
    if (!k) return [{ art: "fehlt" }];
    k.scrollIntoView({ behavior: "instant", block: "center" });
    const kr = k.getBoundingClientRect();
    if (kr.left < -1 || kr.right > W + 1) R.push({ art: "hors-ecran", was: `${Math.round(kr.left)}..${Math.round(kr.right)}` });
    const par = k.previousElementSibling; if (par) { const pr = par.getBoundingClientRect(); if (Math.abs(pr.left - kr.left) > 2 || Math.abs(pr.right - kr.right) > 2) R.push({ art: "aligne", was: `${Math.round(kr.left)}..${Math.round(kr.right)} ≠ ${Math.round(pr.left)}..${Math.round(pr.right)} (${par.className})` }); }
    for (const e of k.querySelectorAll("*")) { const r = e.getBoundingClientRect(); if (r.width > 2 && (r.right > kr.right + 1 || r.left < kr.left - 1)) R.push({ art: "deborde", wo: e.className }); }
    const o = document.elementFromPoint(kr.left + 20, kr.top + 10); if (!o || !k.contains(o)) R.push({ art: "verdeckt", wo: o ? o.className : "rien" });
    return R; });
  if (fe.length) R.push({ art: "pageerror", was: fe[0].slice(0, 90) });
  out.push({ w, h, R }); rot += R.length;
  if (process.argv[4]) await p.screenshot({ path: `${process.argv[4]}/nw-${w}x${h}.png` });
  await p.context().close();
}
await b.close(); writeFileSync(process.argv[3], JSON.stringify({ rot, out }, null, 1));
console.log(`Profil · Nachweise Team-Chat : ${G.length} tailles, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.w + "x" + e.h, JSON.stringify(e.R).slice(0, 300));
