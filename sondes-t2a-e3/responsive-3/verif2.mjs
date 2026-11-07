import { chromium } from "playwright";
const BASIS = process.argv[2], AUS = process.argv[3];
const browser = await chromium.launch();
for (const [w, h] of [[320, 640], [375, 812], [414, 896], [568, 320], [640, 900], [700, 900], [768, 1024], [1024, 768], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${BASIS}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 });
  await page.waitForTimeout(1500);
  const sp = page.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().click(); await page.waitForTimeout(800); }
  const rects = async (tag) => page.evaluate((tag) => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); const st = getComputedStyle(e); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), z: st.zIndex, d: st.display }; };
    const j = document.querySelector("[data-anker=josan-knopf]");
    let hit = null;
    if (j) { const b = j.getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); hit = e ? (e.getAttribute("data-anker") || e.closest("[data-anker]")?.getAttribute("data-anker") || e.tagName) : null; }
    return { tag, j: r("[data-anker=josan-knopf]"), fab: r("[data-anker='ma-team.neu']"), hitAuCentreDuJ: hit };
  }, tag);
  await page.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Plan/ }).first().click(); await page.waitForTimeout(800);
  console.log(w, JSON.stringify(await rects("plan")));
  await page.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click(); await page.waitForTimeout(800);
  console.log(w, JSON.stringify(await rects("team")));
  await page.screenshot({ path: `${AUS}/${w}-team-bas.png` });
  await page.click("[data-anker='ma-team.neu']"); await page.waitForTimeout(600);
  const e = page.locator("[data-anker='ma-team.neu.abt.einsatzleitung']");
  await e.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  const box = await e.boundingBox();
  let ok = false; try { await e.click({ trial: true, timeout: 3000 }); ok = true; } catch (x) { ok = String(x.message).split("\n")[0]; }
  console.log(w, "einsatzleitung box", JSON.stringify(box), "cliquable", ok);
  await page.screenshot({ path: `${AUS}/${w}-neu-haut.png` });
  await ctx.close();
}
await browser.close();
