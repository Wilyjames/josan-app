import { chromium } from "playwright";
const b = await chromium.launch();
for (const [w, h] of [[375, 812], [768, 1024]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(process.argv[2] + "/ma/chat?dev=ma&mid=fabian-nack"); await p.waitForSelector(".maapp [data-anker=ma-tabbar]"); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().click(); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(800);
  const etat = () => p.evaluate(() => { const j = document.querySelector("[data-anker=josan-knopf]"); if (!j) return "pas de J"; const s = getComputedStyle(j); const b = j.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { cls: j.className, op: s.opacity, pe: s.pointerEvents, vis: s.visibility, tr: s.transform, box: [Math.round(b.left), Math.round(b.top)], hit: hit ? (hit.getAttribute("data-anker") || hit.className || hit.tagName) : null, scrollY: Math.round(scrollY) }; });
  console.log(w, "haut", JSON.stringify(await etat()));
  await p.mouse.wheel(0, 600); await p.waitForTimeout(1200);
  console.log(w, "après défilement bas", JSON.stringify(await etat()));
  await p.mouse.wheel(0, -300); await p.waitForTimeout(1200);
  console.log(w, "après défilement haut", JSON.stringify(await etat()));
}
await b.close();
