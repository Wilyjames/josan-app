// RETEST 3.5.4 · Teil « Scrollen » (RETEST-354b) — eigene Tür : wie scripts/retest35/lohn/gemeinsam.mjs,
// aber mit dem Chromium dieses Containers und dem master-Testkonto (VT2609). Passwort nur aus process.env.
import { chromium } from "playwright";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

export const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
export const KONTO = { master: "p-rolle-master@josan-test.invalid" };
export const GERAET = { desktop: { width: 1280, height: 800 }, telefon: { width: 390, height: 844 } };
const EXE = process.env.PW_CHROMIUM || "/opt/pw-browsers/chromium";

export async function oeffnen(rolle, geraet = "desktop") {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const browser = await chromium.launch({ executablePath: EXE });
  const ctxOpt = { viewport: GERAET[geraet], colorScheme: "light", locale: "de-DE", timezoneId: "Europe/Berlin",
    serviceWorkers: "block", ...(geraet === "telefon" ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) };
  let ctx, page, r = { lebt: false };
  for (let v = 0; v < 3 && !r.lebt; v++) {
    if (ctx) await ctx.close().catch(() => {});
    ctx = await browser.newContext(ctxOpt); page = await ctx.newPage();
    try {
      await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
      r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO[rolle] }, sekunden: 90 });
    } catch (e) { r = { lebt: false, zustand: "fehler", grund: e.message.split("\n")[0] }; }
    if (!r.lebt) console.error(`[anmelden] ${rolle} Versuch ${v + 1}: ${r.zustand}`);
  }
  if (!r.lebt) { await browser.close(); throw new Error(`Anmeldung ${rolle} nicht offen: ${r.zustand}`); }
  await page.waitForSelector("nav.side-nav, nav, .side", { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2500);
  await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
  return { browser, ctx, page };
}
