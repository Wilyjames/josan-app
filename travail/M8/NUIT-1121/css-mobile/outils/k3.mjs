import { chromium } from "playwright";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 844 }, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto("http://127.0.0.1:5199/?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-anker=ma-tab-plan]", { state: "attached", timeout: 180000 }); await page.waitForTimeout(900);
await page.locator("[data-anker=ma-tab-plan]").first().click({ force: true }).catch(() => page.evaluate(() => document.querySelector("[data-anker=ma-tab-plan]").click()));
await page.getByRole("button", { name: "Vorherige Woche" }).click({ timeout: 60000 });
await page.waitForSelector(".mx-sc-tp", { timeout: 60000 }); await page.locator(".mx-sc-tp").first().click(); await page.waitForSelector(".mx-nums"); await page.waitForTimeout(900);
for (const [nom, css] of [["avant", ""], ["essai-b", ".maapp .mx-num:has(.mx-cpy){padding-right:12px}.maapp .mx-num:has(.mx-cpy) small{padding-right:30px}.maapp .mx-num b{letter-spacing:0}"]]) {
  if (css) await page.addStyleTag({ content: css }); await page.waitForTimeout(300);
  const r = await page.evaluate(() => { const e = document.querySelector(".mx-num"); const b = e.querySelector("b"), c = e.querySelector(".mx-cpy"); const rg = document.createRange(); rg.selectNodeContents(b); const t = rg.getBoundingClientRect(), k = c.getBoundingClientRect();
    return { texte: [Math.round(t.left), Math.round(t.top), Math.round(t.right), Math.round(t.bottom)], bouton: [Math.round(k.left), Math.round(k.top), Math.round(k.right), Math.round(k.bottom)], chevauche: t.right > k.left && t.top < k.bottom && t.bottom > k.top }; });
  console.log(nom, JSON.stringify(r)); await page.locator(".mx-nums").screenshot({ path: `cap/c1280-${nom}-tuiles.png` });
}
await b.close();
