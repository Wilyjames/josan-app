// RETEST 3.5 · Kreislauf 6 Material — gemeinsame Anmeldung (nur Staging).
// Das Passwort kommt nur aus process.env.JOSAN_V10_KAMPAGNE_PASSWORT und wird nie ausgegeben.
import { chromium } from "playwright";
export const BASIS = "https://josan-app-staging.josan-cockpit.workers.dev";
export const KONTEN = { material: "p-rolle-material@josan-test.invalid", master: "p-rolle-master@josan-test.invalid" };
export const SHOTS = new URL("../../../docs/AUTOPILOT/RETEST35/material/", import.meta.url).pathname;

export async function oeffnen(rolle, { breite = 1280, hoehe = 900 } = {}) {
  if (/pw:/.test(process.env.DEBUG || "") || process.env.PWDEBUG) throw new Error("Playwright-Journale aktiv: Abbruch");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, colorScheme: "light", locale: "de-DE",
    isMobile: breite < 500, hasTouch: breite < 500 });
  const page = await ctx.newPage();
  await page.goto(BASIS, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector("form input[type=email]", { timeout: 30000 });
  const welt = page.locator('[data-welt="disposition"]');
  if (await welt.count()) await welt.first().click();
  await page.fill("form input[type=email]", KONTEN[rolle]);
  await page.fill("form input[type=password]", process.env.JOSAN_V10_KAMPAGNE_PASSWORT || "");
  await page.click("form button[type=submit]");
  await page.waitForFunction(() => !document.querySelector("form input[type=password]"), null, { timeout: 30000 });
  await page.waitForFunction(() => !/WIRD GELADEN/i.test(document.body.innerText || ""), null, { timeout: 90000 }).catch(() => {});
  await page.waitForTimeout(2500);
  // Thema hell erzwingen, falls die App eine eigene Wahl hat
  await page.evaluate(() => { try { document.documentElement.dataset.theme = "light"; } catch {} });
  return { browser, ctx, page };
}
