// RETEST 3.5 · Kreislauf 2 Kraftstoff — gemeinsame Helfer (Staging only).
// Passwort nur über process.env.JOSAN_V10_KAMPAGNE_PASSWORT, nie ausgegeben.
import { chromium } from "playwright";
export const BASE = "https://josan-app-staging.josan-cockpit.workers.dev";
export const SHOTS = "docs/AUTOPILOT/RETEST35/kraftstoff";
export const KONTO = {
  kraftstoff: { mail: "p-rolle-kraftstoff@josan-test.invalid", welt: "disposition" },
  mitarbeiter: { mail: "p-vt2609-m01@josan-test.invalid", welt: "mitarbeiter" },
};
export const GERAET = { desktop: { viewport: { width: 1280, height: 800 } }, telefon: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } };

export async function oeffnen(rolle, geraet, { mail } = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...GERAET[geraet], colorScheme: "light", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));
  const schreib = [];
  page.on("request", (r) => {
    const m = r.method(); const u = r.url();
    if (!/supabase/.test(u) || m === "GET" || m === "HEAD" || m === "OPTIONS") return;
    if (/\/auth\/v1\//.test(u) || /\/rpc\/[a-z_]*lesen/.test(u)) return;
    schreib.push({ t: Date.now(), m, pfad: new URL(u).pathname + (new URL(u).search || "").slice(0, 120), body: (r.postData() || "").slice(0, 160) });
  });
  page.on("response", (res) => {
    const e = schreib.find((s) => !s.status && res.request().url().includes(s.pfad.split("?")[0]) && res.request().method() === s.m);
    if (e) e.status = res.status();
  });
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForSelector("form input[type=email]", { timeout: 60000 });
  const k = KONTO[rolle];
  const welt = await page.$(`[data-welt="${k.welt}"]`);
  if (welt) { await welt.click(); await page.waitForTimeout(200); }
  await page.fill("form input[type=email]", mail || k.mail);
  await page.fill("form input[type=password]", process.env.JOSAN_V10_KAMPAGNE_PASSWORT || "");
  await page.click("form button[type=submit]");
  await page.waitForFunction(() => !document.querySelector("form input[type=password]"), null, { timeout: 45000 }).catch(() => {});
  await page.waitForFunction(() => !/WIRD GELADEN|Wird geladen/i.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const err = await page.evaluate(() => [...document.querySelectorAll(".jg-err,[role=alert]")].map((e) => e.innerText).join(" | ").slice(0, 200));
  const offen = await page.evaluate(() => !document.querySelector("form input[type=password]"));
  return { browser, ctx, page, fehler, schreib, offen, err };
}
export const text = (page, n = 1500) => page.evaluate((n) => document.body.innerText.replace(/\n{2,}/g, "\n").slice(0, n), n);
