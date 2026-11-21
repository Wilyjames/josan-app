// capture-glocke-dispo.mjs <basis> <aus> : la cloche de la Disposition (Administrator) à 1280 × 800, recadrée sur son en-tête et ses premiers groupes, clair + sombre.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const [basis, aus] = process.argv.slice(2);
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(basis)) process.exit(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
const page = await ctx.newPage();
await page.goto(basis + "/?dev=dispo");
const b = page.getByRole("button").filter({ hasText: /^Administrator/ }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2000);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
await page.locator("[data-anker=schale-glocke-knopf]").first().click(); await page.waitForSelector(".nc-close", { timeout: 60000 }); await page.waitForTimeout(600);
for (const [t, n] of [["light", "clair"], ["dark", "sombre"]]) {
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(300);
  const x = await page.locator(".nc-close").first().boundingBox();
  const x0 = Math.max(0, x.x - 440); const clip = { x: x0, y: Math.max(0, x.y - 14), width: Math.min(1280 - x0, x.x + x.width + 16 - x0), height: 320 };
  await page.screenshot({ path: `${aus}-${n}.png`, clip }); console.log(`${aus}-${n}.png ${Math.round(clip.width)}×${clip.height}`);
}
await br.close();
