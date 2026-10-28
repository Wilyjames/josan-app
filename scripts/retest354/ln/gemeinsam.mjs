// RETEST 3.5.4 · Teil c « LN im geschlossenen Oktober » — eigene Tür (Kopie von
// scripts/retest35/lohn/gemeinsam.mjs, mit Chromium-Pfad dieses Containers).
// Passwort nur aus process.env.JOSAN_V10_KAMPAGNE_PASSWORT, nie ausgegeben.
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

export const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
export const HIER = path.dirname(fileURLToPath(import.meta.url));
export const KONTO = { lohn: "p-rolle-lohn@josan-test.invalid", master: "p-rolle-master@josan-test.invalid" };
const CHROMIUM = process.env.RETEST_CHROMIUM || "/opt/pw-browsers/chromium";

export async function oeffnen(rolle) {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const browser = await chromium.launch({ executablePath: CHROMIUM });
  const ctxOpt = { viewport: { width: 1400, height: 950 }, colorScheme: "light", locale: "de-DE", serviceWorkers: "block" };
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
  if (!r.lebt) { await browser.close(); throw new Error(`Anmeldung ${rolle} nicht offen: ${r.zustand} · ${r.grund}`); }
  await page.waitForSelector("nav.side-nav, nav", { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2500);
  return { browser, ctx, page };
}

export const clientName = (page) => page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /assets\/index-/.test(s)) || "");
export const NAV = "nav.side-nav button, nav.side-nav a";
export const menue = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0]).filter(Boolean), NAV);
export const geh = (page, text) => page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0] === t); if (el) { el.click(); return true; } return false; }, { sel: NAV, t: text });
