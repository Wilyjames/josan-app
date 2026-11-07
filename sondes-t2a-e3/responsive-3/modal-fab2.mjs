import { chromium } from "playwright";
const b = await chromium.launch();
for (const [w, h] of [[320, 640], [375, 812], [414, 896], [568, 320], [640, 900], [768, 1024], [1024, 768], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(process.argv[2] + "/ma/chat?dev=ma&mid=fabian-nack"); await p.waitForSelector(".maapp [data-anker=ma-tabbar]"); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().click(); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(800);
  await p.click("[data-anker=ma-einreichen]"); await p.click("[data-anker='ma-einreichen.urlaub']"); await p.waitForSelector(".modal"); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const f = document.querySelector("[data-anker='ma-team.neu']"); if (!f) return "pas de FAB"; const fb = f.getBoundingClientRect(); const hit = document.elementFromPoint(fb.left + fb.width / 2, fb.top + fb.height / 2); return { fabZ: getComputedStyle(f).zIndex, modalBgZ: getComputedStyle(document.querySelector(".modal-bg")).zIndex, hitAuCentreDuFab: hit ? (hit.getAttribute("data-anker") || hit.className || hit.tagName) : null }; });
  console.log(w, JSON.stringify(r)); await p.screenshot({ path: `r3v/${w}-modal-fab.png` });
}
await b.close();
