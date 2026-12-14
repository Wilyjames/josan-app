// ============================================================
//  AUTO-GELD (14.12.2026, INCIDENT 21:49Z) — l'écran Kraftstoff › Lexoffice dans Chromium, après 20261214160200 :
//  la carte du Geld-Autopilot dit « Bereit zum Senden — bitte prüfen », sans heure automatique ni Einspruch ; « Vor dem
//  Senden prüfen » ouvre LA FEUILLE de ce Beleg (clé hotfix:lexoffice_vorschau_1214), AUCUNE rpc d'envoi au clic.
//  Scène du banc hotfix-lexoffice-vorschau-1214 (?geld=1 ; ?geldalt=1 = la réponse d'avant, pour la capture « vorher »).
//  BANC_BILDER=<dossier> : captures 390 / 1440, clair / sombre (vorher, carte, feuille ouverte depuis la carte). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(ICI, "../../..");
const STUB = path.join(ICI, "..", "hotfix-lexoffice-vorschau-1214", "buehne", "supabase-stub.js");
const SEITE = "/src/__tests__/hotfix-lexoffice-vorschau-1214/buehne/vorschau.html";
const BILDER = process.env.BANC_BILDER || "";
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
function doublure() {
  return { name: "geld-doublure", enforce: "pre", resolveId(src, importer) {
    if (importer && importer !== STUB && /(^|\/)supabase\.js$/.test(src) && /kraftstoff/.test(importer)) return STUB;
    return null;
  } };
}
let server, browser, basis, grund = "";
beforeAll(async () => {
  try {
    server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", plugins: [doublure()],
      server: { port: 0, host: "127.0.0.1", hmr: false } });
    await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 180000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const oeffnen = async ({ breite = 1440, dunkel = false, alt = false } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: BILDER ? 2 : 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?an=1&geld=1${alt ? "&geldalt=1" : ""}${dunkel ? "&dunkel=1" : ""}`, { timeout: 300000 });
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 120000 });
  await page.locator(".kf-reiter").first().waitFor({ timeout: 30000 });
  await page.locator("[data-anker='kraftstoff.bereich-belege']").click();
  await page.locator("[data-anker='kraftstoff.reiter-lexoffice']").click();
  await page.locator("[data-anker='kraftstoff.geld-autopilot']").waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const karte = (page) => page.locator("[data-anker='kraftstoff.geld-autopilot']");
const blatt = (page) => page.locator("[data-anker='kraftstoff.lexoffice-vorschau']");
const bild = async (page, name, el = null) => { if (!BILDER) return; fs.mkdirSync(BILDER, { recursive: true });
  if (el) { await el.scrollIntoViewIfNeeded(); } await page.screenshot({ path: path.join(BILDER, name) }); };

describe("INCIDENT 14.12 · Lexoffice jamais automatique · Chromium", () => {
  for (const breite of [1440, 390]) {
    for (const dunkel of [false, true]) {
      const tag = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      it(`${tag} : « Bereit zum Senden — bitte prüfen » ; « Vor dem Senden prüfen » ouvre la feuille, aucune rpc d'envoi`, async () => {
        if (grund) throw new Error("Chromium/Vite : " + grund);
        const vor = await oeffnen({ breite, dunkel, alt: true });
        await expect(karte(vor.page).innerText()).resolves.toMatch(/Läuft bald automatisch/);
        await bild(vor.page, `vorher-${tag}-karte.png`, karte(vor.page));
        await vor.ctx.close();
        const { page, ctx, fehler } = await oeffnen({ breite, dunkel });
        const t = await karte(page).innerText();
        expect(t).toMatch(/Bereit zum Senden — bitte prüfen/);
        expect(t).not.toMatch(/Läuft bald automatisch|Automatische Freigabe|Einspruch/);
        expect(t).toMatch(/nie automatisch an Lexoffice/);
        await bild(page, `nachher-${tag}-karte.png`, karte(page));
        const knopf = karte(page).locator("[data-anker='kraftstoff.geld-autopilot-pruefen']").first();
        await knopf.click();
        await blatt(page).waitFor({ timeout: 15000 });
        await expect(blatt(page).innerText()).resolves.toMatch(/Vor dem Senden prüfen/);
        const rpc = await page.evaluate(() => window.__rpc.map((r) => r.name));
        expect(rpc.filter((n) => /freigeben|senden/.test(n)), "rien n'est envoyé au clic").toEqual([]);
        await bild(page, `nachher-${tag}-blatt.png`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        expect(fehler).toEqual([]);
        await ctx.close();
      }, 400000);
    }
  }
});
