// RETEST 3.5 · LN — gemeinsame Hilfen. Nur Staging; das Passwort nur über process.env.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
export const BASIS = "https://josan-app-staging.josan-cockpit.workers.dev";
export const BELEG = new URL("../../../docs/AUTOPILOT/RETEST35/ln/", import.meta.url).pathname;
export const KONTO = {
  lnb: { mail: "p-rolle-lnb@josan-test.invalid", welt: "disposition" },
  teamleiter: { mail: "p-rolle-teamleiter@josan-test.invalid", welt: "disposition" },
  mitarbeiter: { mail: "p-vt2609-m01@josan-test.invalid", welt: "mitarbeiter" },
};
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

export async function oeffnen(rolle, { breite = 1280 } = {}) {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  mkdirSync(BELEG, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite > 500 ? 800 : 844 },
    colorScheme: "light", isMobile: breite <= 500, hasTouch: breite <= 500 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror:", String(e.message).slice(0, 160)));
  for (let v = 1; ; v++) { try { await page.goto(BASIS + "/", { waitUntil: "domcontentloaded", timeout: 45000 }); break; } catch (e) { if (v >= 3) throw e; await warte(3000); } }
  await page.waitForSelector("form input[type=email]", { timeout: 45000 });
  if (!page.url().startsWith(BASIS)) throw new Error("Adresse verlassen");
  const k = KONTO[rolle];
  const tab = await page.$(`[data-welt="${k.welt}"]`); if (tab) { await tab.click(); await warte(200); }
  await page.fill("form input[type=email]", k.mail);
  await page.fill("form input[type=password]", process.env.JOSAN_V10_KAMPAGNE_PASSWORT);
  await page.click("form button[type=submit]");
  for (let i = 0; i < 60; i++) { await warte(500); if (!(await page.$("form input[type=password]"))) break; }
  if (await page.$("form input[type=password]")) {
    const err = await page.$$eval(".jg-err, [role=alert]", (n) => n.map((e) => e.innerText).join(" | "));
    throw new Error(`Login ${rolle} gescheitert: ${err.slice(0, 160)}`);
  }
  for (let i = 0; i < 60; i++) { await warte(500); if (!/WIRD GELADEN/i.test(await page.evaluate(() => document.body.innerText))) break; }
  await warte(1500);
  return { browser, ctx, page };
}
export const shot = (page, name) => page.screenshot({ path: BELEG + name + ".png", fullPage: false }).then(() => "docs/AUTOPILOT/RETEST35/ln/" + name + ".png");
export const text = (page) => page.evaluate(() => document.body.innerText);
export { warte };
