// capture-ma.mjs <aus> <sel> [welt=palette] [mid=ma-13] [fil="BS-014 Nordring"] : fil Team de la MA-App à 1280 × 800, clair + sombre.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const [aus, sel, welt = "palette", mid = "ma-13", fil = "BS-014 Nordring"] = process.argv.slice(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
for (const [d, n] of [[false, "clair"], [true, "sombre"]]) {
  const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* rien */ } }, d);
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:5195/?dev=ma&welt=${welt}&mid=${mid}`);
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 }); await page.waitForTimeout(800);
  await page.locator("[data-anker=ma-tab-chat]").first().click();
  await page.locator("button.mx-trow", { hasText: fil }).first().click({ timeout: 60000 });
  await page.waitForSelector(sel, { timeout: 60000 }); await page.waitForTimeout(600);
  const bx = await page.locator(sel).first().boundingBox();
  const clip = { x: Math.max(0, bx.x - 16), y: Math.max(0, bx.y - 12), width: Math.min(520, bx.width + 32), height: Math.min(140, bx.height + 24) };
  await page.screenshot({ path: `${aus}-${n}.png`, clip }); console.log(`${aus}-${n}.png thème=${await page.evaluate(() => document.documentElement.dataset.theme)}`);
  await ctx.close();
}
await br.close();
