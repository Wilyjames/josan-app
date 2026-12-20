// ============================================================
//  JUMEAU LIVE 1218 · E2 — le bandeau du pouls dans Chromium (scène browser/planspiel.jsx, feuille de l'app, ville générée).
//   ① clé du pouls AUS : la ville d'aujourd'hui, aucun bandeau, aucun PL_PULS ;
//   ② AN : le bandeau est dans l'en-tête ; canal jamais vu (harnais sans réseau) → « Live: nicht gemessen », jamais « Live » ;
//      canal SUBSCRIBED → « Live · Stand hh:mm » ; canal refusé → « Live unterbrochen seit hh:mm » ; hors ligne → « Offline » ;
//      chaque état porte son mot et son signe (jamais la couleur seule) ; aucune erreur de console ;
//   ③ 390 / 768 / 1440 / 1920, clair et sombre : le bandeau tient dans l'en-tête, aucun défilement horizontal.
//  RELEVES=<dossier> : écrit les captures de l'en-tête (deviceScaleFactor 2). Les états du canal sont posés par le registre
//  de l'app (src/lib/kanalstatus.js, le même module que l'app) : le harnais n'ouvre aucun WebSocket. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)
  server = await createServer({ root: WURZEL, plugins: [paieAttrappe()], configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ live = true, breite = 1440, dark = false, p = "chefin" } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: RELEVES ? 2 : 1 });
  const page = await context.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${p}&an=1${live ? "&live=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForTimeout(400);
  return { context, page, fehler };
};
// pose l'état du canal dans le registre de l'app, puis un événement réel (online) fait relire le bandeau
// (texte, pas fonction : vitest réécrirait l'import() de la fonction)
const kanal = (page, status) => page.evaluate(`import("/src/lib/kanalstatus.js").then((m) => { m.kanalStatusLeser("app_state_rt", () => {})(${JSON.stringify(status)}); window.dispatchEvent(new Event("online")); })`);
const band = (page) => page.evaluate(() => { const el = document.querySelector(".ps1215 .pl-titel .pl-live"); return el ? { text: el.textContent, art: el.getAttribute("data-art"), role: el.getAttribute("role") } : null; });
const knips = async (page, name) => { if (!RELEVES) return; fs.mkdirSync(RELEVES, { recursive: true }); await page.locator(".ps1215 .pl-kopf").screenshot({ path: path.join(RELEVES, `${name}.png`) }); };

describe("JUMEAU LIVE 1218 · E2 · le bandeau du pouls, Chromium", () => {
  it("① clé AUS : aucun bandeau, aucun PL_PULS", async () => {
    const { context, page, fehler } = await oeffnen({ live: false });
    expect(await band(page)).toBe(null);
    expect(await page.evaluate(() => window.PL_PULS === undefined && typeof window.PL_APP.pulsRelesen === "undefined")).toBe(true);
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  it("② AN : nicht gemessen → Live → unterbrochen → Offline, chaque état avec son mot", async () => {
    const { context, page, fehler } = await oeffnen({});
    let b = await band(page);
    expect(b.role).toBe("status");
    expect(b.art).toBe("unbekannt");
    expect(b.text).toMatch(/^○Live: nicht gemessen · Stand (\d\d:\d\d|nicht gelesen)$/);
    expect(typeof (await page.evaluate(() => typeof window.PL_APP.pulsRelesen))).toBe("string");
    await kanal(page, "SUBSCRIBED");
    b = await band(page);
    expect(b.art).toBe("live"); expect(b.text).toMatch(/^●Live · Stand \d\d:\d\d$/);
    await knips(page, "e2-live-1440-hell");
    await kanal(page, "CHANNEL_ERROR");
    b = await band(page);
    expect(b.art).toBe("unterbrochen"); expect(b.text).toMatch(/^▲Live unterbrochen seit \d\d:\d\d · Stand \d\d:\d\d$/);
    await knips(page, "e2-unterbrochen-1440-hell");
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event("offline")));
    b = await band(page);
    expect(b.art).toBe("offline"); expect(b.text).toMatch(/^■Offline · Stand \d\d:\d\d$/);
    await knips(page, "e2-offline-1440-hell");
    await context.setOffline(false);
    expect(fehler).toEqual([]);
    await context.close();
  }, 300000);

  it("③ 390 / 768 / 1440 / 1920, clair et sombre : le bandeau tient, aucun défilement horizontal", async () => {
    for (const breite of [390, 768, 1440, 1920]) for (const dark of [false, true]) {
      const { context, page, fehler } = await oeffnen({ breite, dark });
      await kanal(page, "SUBSCRIBED");
      const m = await page.evaluate(() => { const el = document.querySelector(".ps1215 .pl-titel .pl-live"), k = document.querySelector(".ps1215 .pl-kopf"); const a = el.getBoundingClientRect(), b = k.getBoundingClientRect(); const t = el.querySelector("span"); return { sichtbar: !!t && getComputedStyle(t).display !== "none" && t.getBoundingClientRect().width > 0, drin: a.left >= b.left - 1 && a.right <= b.right + 1, scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, text: el.textContent }; });
      expect(m.sichtbar, `${breite} ${dark} : le mot du bandeau doit se voir (jamais la couleur seule)`).toBe(true);
      expect(m.drin, `${breite} ${dark}`).toBe(true);
      expect(m.scroll, `${breite} ${dark}`).toBeLessThanOrEqual(0);
      expect(m.text).not.toMatch(/undefined|NaN/);
      await knips(page, `e2-live-${breite}-${dark ? "dunkel" : "hell"}`);
      if (breite === 390) { await kanal(page, "TIMED_OUT"); await knips(page, `e2-unterbrochen-390-${dark ? "dunkel" : "hell"}`); }
      expect(fehler).toEqual([]);
      await context.close();
    }
  }, 900000);
});
