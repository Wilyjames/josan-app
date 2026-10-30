// K3-COCKPIT-29 · Probe : Anmeldung je Rolle auf Staging, Menü lesen. Nur lesen.
import { chromium } from "playwright";
const STAGING = (process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const ROLLEN = (process.argv[2] || "einsatzleiter").split(",");
const { anmeldenVt2609ImFenster } = await import("../../v10/oeil/vt2609-anmeldung.mjs");
const browser = await chromium.launch();
for (const rolle of ROLLEN) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "de-DE", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
  const r = await anmeldenVt2609ImFenster(page, { karte: { konto: `p-rolle-${rolle}@josan-test.invalid` }, sekunden: 90 });
  await page.waitForTimeout(3000);
  await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
  const menu = await page.evaluate(() => [...document.querySelectorAll("[data-view]")].map((e) => e.getAttribute("data-view")));
  const ma = await page.evaluate(() => [...document.querySelectorAll("[data-anker^='ma-tab-']")].map((e) => e.getAttribute("data-anker")));
  console.log(rolle, r.lebt, r.zustand || "", "views:", [...new Set(menu)].join(","), "ma:", ma.join(","));
  await ctx.close();
}
await browser.close();
