// ============================================================
//  AUTO-GELD (14.12.2026, INCIDENT 21:49Z) — l'écran Kraftstoff › Lexoffice dans Chromium, après 20261214160200 :
//  la carte du Geld-Autopilot n'est plus qu'UNE ligne discrète (la règle), fond clair de l'onglet (jamais bleu nuit), sans
//  compteurs, liste ni bouton ; la liste « Bereit zum Senden » de l'onglet reste en dessous. Aucune rpc d'envoi à l'affichage.
//  Scène du banc hotfix-lexoffice-vorschau-1214 (?geld=1). BANC_BILDER=<dossier> : captures 390 / 1440, clair / sombre
//  (« nachher »). DONNÉES INVENTÉES.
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
// Recadré sur l'onglet Lexoffice seul (du titre au groupe « Bereit zum Senden ») : l'en-tête du module de la scène n'est pas celui de l'app.
const bild = async (page, name) => { if (!BILDER) return; fs.mkdirSync(BILDER, { recursive: true });
  const tab = page.locator("[data-kf-lx='1212']"); await tab.scrollIntoViewIfNeeded();
  const b = await tab.boundingBox(); const sy = await page.evaluate(() => window.scrollY);
  await page.screenshot({ path: path.join(BILDER, name), fullPage: true, clip: { x: b.x, y: b.y + sy, width: b.width, height: Math.min(b.height, page.viewportSize().width < 600 ? 1100 : 760) } }); };

const REGEL = "Tankbelege gehen nie automatisch an Lexoffice — jeden Beleg prüfen und selbst freigeben.";
describe("INCIDENT 14.12 · Lexoffice jamais automatique · Chromium", () => {
  for (const breite of [1440, 390]) {
    for (const dunkel of [false, true]) {
      const tag = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      it(`${tag} : une ligne discrète (la règle), fond clair de l'onglet, la liste « Bereit zum Senden » dessous, aucune rpc d'envoi`, async () => {
        if (grund) throw new Error("Chromium/Vite : " + grund);
        const { page, ctx, fehler } = await oeffnen({ breite, dunkel });
        expect((await karte(page).innerText()).trim()).toBe(REGEL);
        expect(await karte(page).locator("button, ul, li").count()).toBe(0);
        const farben = await page.evaluate(() => {
          const k = document.querySelector("[data-anker='kraftstoff.geld-autopilot']");
          const kopf = document.querySelector("[data-kf-lx='1212'] .kflx-fach-kopf");
          return { k: getComputedStyle(k).backgroundColor, kopf: kopf && getComputedStyle(kopf).backgroundColor, h: k.getBoundingClientRect().height };
        });
        expect(farben.k).not.toBe("rgb(20, 33, 61)");
        expect(farben.k, "le même papier que l'en-tête de groupe").toBe(farben.kopf);
        expect(farben.h).toBeLessThan(breite < 600 ? 90 : 50);
        await expect(page.locator("[data-kf-lx='1212']").innerText()).resolves.toMatch(/Bereit zum Senden/);
        await bild(page, `nachher-${tag}-tab.png`);
        const rpc = await page.evaluate(() => window.__rpc.map((r) => r.name));
        expect(rpc.filter((n) => /freigeben|senden/.test(n)), "rien n'est envoyé").toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
        expect(fehler).toEqual([]);
        await ctx.close();
      }, 400000);
    }
  }
});
