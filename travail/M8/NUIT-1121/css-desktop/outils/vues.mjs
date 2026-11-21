// vues.mjs <dir> <theme> view1,view2… : capture plein écran (1280×800) de chaque vue, profil Administrator.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const [dir, theme, liste, profil = "Administrator"] = process.argv.slice(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5195/?dev=dispo", { waitUntil: "domcontentloaded" });
const b = page.getByRole("button").filter({ hasText: new RegExp("^" + profil) }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2500);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
for (const v of liste.split(",")) {
  await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), v); await page.waitForTimeout(1800);
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; window.scrollTo(0, 0); }, theme); await page.waitForTimeout(300);
  await page.screenshot({ path: `${dir}/v-${v}-${theme}.png` });
}
await br.close();
