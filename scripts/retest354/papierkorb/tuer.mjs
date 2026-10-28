// RETEST 3.5.4 · papierkorb — eigene Tür: wie retest35/lohn/gemeinsam.mjs, aber mit dem
// Chromium des Containers und dem master-Testkonto; Netzwächter für P0001/42501/HTTP≥400.
import { chromium } from "playwright";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

export const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
export const KONTO = { master: "p-rolle-master@josan-test.invalid" };
export const NAV = "nav.side-nav button, nav.side-nav a";

export async function oeffnen(rolle = "master") {
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const ctxOpt = { viewport: { width: 1280, height: 900 }, colorScheme: "light", locale: "de-DE", serviceWorkers: "block" };
  let ctx, page, r = { lebt: false };
  const netz = [];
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
  // Netzwächter erst nach der Anmeldung: nur die Gesten zählen. Keine Header, keine Bodies mit Tokens.
  page.on("response", async (res) => {
    const u = res.url(); if (!/supabase|\/rest\/|\/rpc\//.test(u)) return;
    let code = "";
    if (res.status() >= 400) { try { const t = await res.text(); code = (t.match(/"code"\s*:\s*"([^"]+)"/) || [])[1] || ""; } catch {} }
    if (res.status() >= 400 || code === "P0001" || code === "42501") netz.push({ status: res.status(), code, pfad: new URL(u).pathname });
  });
  await page.waitForSelector("nav.side-nav, nav", { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2500);
  return { browser, ctx, page, netz };
}

export const menue = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0]).filter(Boolean), NAV);
export const geh = (page, text) => page.evaluate(({ sel, t }) => { const el = [...document.querySelectorAll(sel)].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü]+/, "").trim().split("\n")[0] === t); if (el) { el.click(); return true; } return false; }, { sel: NAV, t: text });
export const knoepfe = (page) => page.evaluate(() => [...document.querySelectorAll("main button, [role=dialog] button")].map((b) => (b.innerText || b.title || b.getAttribute("aria-label") || "").trim().split("\n")[0]).filter(Boolean));
