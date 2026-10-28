// RETEST 3.5 · Kreislauf 5 « Lohn » — gemeinsame Tür: Staging-Adresse, Anmeldung über
// die Hausporte (anmeldenVt2609ImFenster; Passwort nur aus process.env, nie ausgegeben).
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

export const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
export const BELEG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../docs/AUTOPILOT/RETEST35/lohn");
export const KONTO = { lohn: "p-rolle-lohn@josan-test.invalid", chefin: "p-rolle-chefin@josan-test.invalid", mitarbeiter: "p-rolle-mitarbeiter@josan-test.invalid", einsatzleiter: "p-rolle-einsatzleiter@josan-test.invalid", ...Object.fromEntries(Array.from({ length: 15 }, (_, i) => { const n = String(i + 1).padStart(2, "0"); return ["m" + n, `p-vt2609-m${n}@josan-test.invalid`]; })) };
export const GERAET = { desktop: { width: 1280, height: 900 }, telefon: { width: 390, height: 844 } };

export async function oeffnen(rolle, geraet = "desktop", { uhr = null } = {}) {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const browser = await chromium.launch();
  const ctxOpt = { viewport: GERAET[geraet], colorScheme: "light", locale: "de-DE",
    serviceWorkers: "block", acceptDownloads: true, ...(geraet === "telefon" ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) };
  let ctx, page, r = { lebt: false };
  // Staging setzt den Schirm nach vielen Anmeldungen gelegentlich nicht ab (« unentschieden »):
  // bis zu drei Versuche, jeder in einem frischen Kontext.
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
  // RETEST 3.5.2 (c): erst echt angemeldet, dann die Uhr des Browsers gestellt und neu geladen
  // (nur der Client; der Server behält seine Zeit). Mit gestellter Uhr VOR der Anmeldung hält die Sitzung nicht.
  if (uhr) {
    await page.clock.install({ time: new Date(uhr) });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector("nav.side-nav, nav", { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(4000);
  }
  return { browser, ctx, page };
}

export const NAV = "nav.side-nav button, nav.side-nav a";
export const menue = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0]).filter(Boolean), NAV);
export const geh = (page, text) => page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0] === t); if (el) { el.click(); return true; } return false; }, { sel: NAV, t: text });
export const shot = (page, name) => page.screenshot({ path: path.join(BELEG, name + ".png"), fullPage: false, timeout: 60000 }).catch((e) => console.error(`[shot] ${name}: ${e.message.split("\n")[0]}`));
