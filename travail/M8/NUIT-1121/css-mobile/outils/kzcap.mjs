// pastille seule (aucun nom) : node kzcap.mjs <avant|apres> <dossier>
import { chromium } from "playwright"; import fs from "node:fs";
const [, , nom, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const th of ["clair", "sombre"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  if (th === "sombre") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto("http://127.0.0.1:5199/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded" });
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view=showroom]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=showroom]").click());
  await page.waitForSelector(".km-kopfzahl.urg", { timeout: 120000 }); await page.waitForTimeout(600);
  await page.locator(".km-kopfknopf").first().screenshot({ path: `${out}/${nom}-${th}.png` });
  await ctx.close();
}
await b.close();
