// capture-glocke.mjs <aus> : la cloche de la MA-App à 1280 × 800 (monde palette), recadrée sur la première heure (.nc-zeit), clair + sombre.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const [aus] = process.argv.slice(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
for (const [d, n] of [[false, "clair"], [true, "sombre"]]) {
  const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* rien */ } }, d);
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:5195/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 }); await page.waitForTimeout(800);
  await page.locator("[data-anker=schale-glocke-knopf]").first().click();
  await page.waitForSelector(".nc-zeit", { timeout: 60000 }); await page.waitForTimeout(600);
  const el = page.locator(".nc-zeit:visible").first().locator("xpath=..");
  await el.screenshot({ path: `${aus}-${n}.png` }); console.log(`${n} thème=${await page.evaluate(() => document.documentElement.dataset.theme)} ${JSON.stringify(await el.evaluate((e) => e.className))}`);
  await ctx.close();
}
await br.close();
