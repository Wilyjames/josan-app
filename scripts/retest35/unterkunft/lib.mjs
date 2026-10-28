// RETEST 3.5 · Kreislauf 3 Unterkunft — Anmeldung auf Staging. Das Passwort
// kommt nur aus process.env.JOSAN_V10_KAMPAGNE_PASSWORT und wird nie ausgegeben.
import { chromium } from "playwright";
export const BASIS = "https://josan-app-staging.josan-cockpit.workers.dev";
export const BELEG = "docs/AUTOPILOT/RETEST35/unterkunft";
export const KONTO = { unterkunft: "p-rolle-unterkunft@josan-test.invalid", master: "p-rolle-master@josan-test.invalid" };

export async function oeffnen(rolle, { breite = 1280, hoehe = 860 } = {}) {
  const pw = process.env.JOSAN_V10_KAMPAGNE_PASSWORT;
  if (!pw) throw new Error("JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const browser = await chromium.launch({ args: process.env.RT_H1 ? ["--disable-http2"] : [], ...(process.env.RT_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}) });
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, colorScheme: "light", locale: "de-DE", timezoneId: "Europe/Berlin" });
  // Das Hintergrundvideo der Anmeldeseite hält eine Verbindung offen; für den Test unnötig.
  await ctx.route("**/rail-bg.mp4", (r) => r.abort());
  // In diesem Container bleiben einzelne Chromium-Anfragen zufällig ohne Antwort
  // (auch statische Dateien, die per curl sofort kommen). Jede Anfrage geht daher
  // über route.fetch, mit Zeitlimit und bis zu drei Versuchen. Nichts wird protokolliert.
  if (!process.env.RT_OHNE_RELAIS) await ctx.route(/^https:\/\//, async (route) => {
    for (let i = 0; i < 3; i++) {
      try { const res = await route.fetch({ timeout: 20000 }); return await route.fulfill({ response: res }); }
      catch (e) { if (i === 2) return route.abort(); }
    }
  });
  const page = await ctx.newPage();
  if (process.env.RT_DIAG) {
    const offen = new Map(); globalThis.__offen = offen;
    page.on("request", (r) => offen.set(r, r.method() + " " + r.url().split("?")[0].slice(0, 100)));
    page.on("requestfinished", (r) => offen.delete(r)); page.on("requestfailed", (r) => offen.delete(r));
    page.on("requestfailed", (r) => console.log("FAIL", r.url().split("?")[0].slice(0, 100), r.failure()?.errorText));
    page.on("response", (r) => { if (r.status() >= 400 || process.env.RT_DIAG === "2") console.log("HTTP", r.status(), r.url().split("?")[0].slice(0, 100)); });
    page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE", m.text().slice(0, 160)); });
  }
  await page.goto(BASIS, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("form input[type=password]", { timeout: 30000 });
  const tab = await page.$('[data-welt="disposition"]');
  if (tab) { await tab.click(); await page.waitForTimeout(200); }
  await page.fill("form input[type=email]", KONTO[rolle]);
  await page.fill("form input[type=password]", pw);
  await page.click("form button[type=submit]");
  await page.waitForFunction(() => !document.querySelector("form input[type=password]"), null, { timeout: 30000 });
  await page.waitForFunction(() => !/WIRD GELADEN/.test(document.body.innerText), null, { timeout: Number(process.env.RT_WARTE || 60000) }).catch(() => {});
  await page.waitForTimeout(2500);
  return { browser, ctx, page };
}
