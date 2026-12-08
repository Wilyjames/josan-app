// ============================================================
//  M3 (08.12.2026) — « à l'envoi du Tankbeleg ça doit prüfen si le même Tankbeleg est déjà à Lexoffice, sinon ça doit
//  refuser » (kraftstoff:lexoffice_streng_1208, avec kraftstoff:lexoffice_schon_da_1208).
//  Chromium, le VRAI LeitstandBelege (scène buehne-schon-da ?streng=1, supabase.js doublé, fonction de bord doublée) :
//   ① EN AMONT : à l'affichage, F (déjà chez Lexware) est vérifiée d'avance → « Bereits in Lexoffice » sans aucun bouton
//      d'envoi ; « Freigabe bestätigen » : I trouvé à la confirmation → REFUS affiché, AUCUNE Freigabe ; G absent → la
//      Freigabe part ; H Lexoffice en panne → REFUS « nicht möglich », aucune Freigabe ; B « bereits » : plus de
//      « Doch senden », « Als erledigt markieren » reste ; A gesendet : aucun bouton ; pas de défilement à 440 px ;
//   ② AUS (streng absente) : aucune vérification, « Doch senden » d'hier ;
//   ③ BANC_BILDER=<dossier> : captures 440 / 1280, clair / sombre (deviceScaleFactor 1). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(ICI, "../../../..");
const STUB = path.join(ICI, "buehne-schon-da", "supabase-stub.js");
const SEITE = "/src/modules/kraftstoff/__tests__/buehne-schon-da/schonda.html";
const BILDER = process.env.BANC_BILDER || "";
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

function doublure() {
  return { name: "streng-doublure", enforce: "pre", resolveId(src, importer) {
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

const oeffnen = async ({ streng = true, breite = 440, dunkel = false } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 956 : 900 }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?an=1&streng=${streng ? 1 : 0}${dunkel ? "&dunkel=1" : ""}`, { timeout: 240000 });
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 240000 });   // 1er montage à froid (machine chargée)
  await page.locator(".kf-item").first().waitFor({ timeout: 30000 });
  await page.locator("[data-anker='kraftstoff.lexoffice-status']").first().waitFor({ timeout: 30000 });
  await page.waitForLoadState("networkidle");   // Vite peut recharger la page (dépendances optimisées) : on attend qu'elle se taise
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 90000 });
  await page.locator("[data-anker='kraftstoff.lexoffice-status']").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const karte = (page, name) => page.locator(".kf-item", { hasText: name }).first();
const rpcs = (page) => page.evaluate(() => window.__rpc.map((r) => r.name));
const invokes = (page) => page.evaluate(() => (window.__invoke || []).map((r) => r.body.aktion + ":" + r.body.beleg_id));
async function bestaetigen(k) {
  await k.locator("[data-anker='kraftstoff.lexoffice-freigeben']").first().click();
  await k.locator("[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
}
const SCHON_DA = "Dieser Tankbeleg ist bereits in Lexoffice (Nr RE-2026-0815, 04.12.2026, 33,50 €) — nicht gesendet";
const vorabFertig = (page) => page.waitForFunction(() => (window.__invoke || []).filter((r) => r.body.vorab).length >= 4, null, { timeout: 30000 });
const NICHT = "Prüfung bei Lexoffice nicht möglich — später erneut. Nicht gesendet.";

describe("streng · Chromium", () => {
  it("① AN : trouvé → refusé ; absent → la Freigabe part ; Lexoffice en panne → refusé ; plus de « Doch senden »", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen();
    const b = karte(page, "Probe Fahrer B");
    expect(await b.locator("[data-anker='kraftstoff.lexoffice-doch-senden']").count()).toBe(0);
    expect(await b.locator("[data-anker='kraftstoff.lexoffice-erledigt']").count()).toBe(1);
    await vorabFertig(page);
    const f = karte(page, "Probe Fahrer F");
    await f.locator("[data-anker='kraftstoff.lexoffice-status']", { hasText: "Bereits in Lexoffice (Nr RE-2026-0815 · 04.12.2026 · 52,40 €)" }).waitFor({ timeout: 10000 });
    expect(await f.locator("[data-anker='kraftstoff.lexoffice-freigeben']").count()).toBe(0);
    expect(await f.locator("[data-anker='kraftstoff.lexoffice-doch-senden']").count()).toBe(0);
    expect(await f.locator("[data-anker='kraftstoff.lexoffice-erledigt']").count()).toBe(1);
    expect(await karte(page, "Probe Fahrer A").locator("button").filter({ hasText: /freigeben|senden/i }).count()).toBe(0);
    const i9 = karte(page, "Probe Fahrer I");
    await bestaetigen(i9);
    await expect(i9.locator("[data-anker='kraftstoff.lexoffice-streng-abgelehnt']").innerText()).resolves.toBe(SCHON_DA);
    await i9.locator("[data-anker='kraftstoff.lexoffice-status']", { hasText: "Bereits in Lexoffice (Nr RE-2026-0815" }).waitFor({ timeout: 10000 });
    expect(await i9.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").count()).toBe(0);
    expect(await i9.locator("[data-anker='kraftstoff.lexoffice-freigeben']").count()).toBe(0);
    expect(await i9.locator("[data-anker='kraftstoff.lexoffice-erledigt']").count()).toBe(1);
    expect(await rpcs(page)).toEqual([]);
    const g = karte(page, "Probe Fahrer G");
    await bestaetigen(g);
    await page.waitForFunction(() => window.__rpc.some((r) => r.name === "kraftstoff_lexoffice_freigeben" && r.args.p_beleg_id === "bl-g"));
    expect(await g.locator("[data-anker='kraftstoff.lexoffice-streng-abgelehnt']").count()).toBe(0);
    const h = karte(page, "Probe Fahrer H");
    await bestaetigen(h);
    await expect(h.locator("[data-anker='kraftstoff.lexoffice-streng-abgelehnt']").innerText()).resolves.toBe(NICHT);
    expect(await h.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").count()).toBe(1);   // le formulaire reste : « später erneut »
    expect(await rpcs(page)).toEqual(["kraftstoff_lexoffice_freigeben"]);
    expect(await page.evaluate(() => window.__invoke.filter((r) => r.body.vorab).map((r) => r.body.beleg_id).sort())).toEqual(["bl-d", "bl-f", "bl-g", "bl-h", "bl-i"].filter((b) => b !== "bl-d"));
    expect(await page.evaluate(() => window.__invoke.filter((r) => !r.body.vorab).map((r) => r.body.beleg_id))).toEqual(["bl-i", "bl-g", "bl-h"]);
    expect(await page.evaluate(() => window.__toasts.slice())).toEqual([SCHON_DA, "✓ An Lexoffice freigegeben", NICHT]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 480000);

  it("② AUS (streng absente) : aucune vérification, la Freigabe d'hier, « Doch senden » d'hier", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen({ streng: false });
    expect(await karte(page, "Probe Fahrer B").locator("[data-anker='kraftstoff.lexoffice-doch-senden']").count()).toBe(1);
    await bestaetigen(karte(page, "Probe Fahrer D"));
    await page.waitForFunction(() => window.__rpc.some((r) => r.name === "kraftstoff_lexoffice_freigeben"));
    expect(await invokes(page)).toEqual([]);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-streng-abgelehnt']").count()).toBe(0);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 120000);

  it("③ captures 440 / 1280, clair / sombre (BANC_BILDER)", async () => {
    if (grund || !BILDER) return;
    fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [440, 1280]) for (const dunkel of [false, true]) {
      const t = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      const { page, ctx, fehler } = await oeffnen({ breite, dunkel });
      await vorabFertig(page);
      const f = karte(page, "Probe Fahrer I"); const h = karte(page, "Probe Fahrer H");
      await bestaetigen(f);
      await f.locator("[data-anker='kraftstoff.lexoffice-streng-abgelehnt']").waitFor({ timeout: 10000 });
      await bestaetigen(h);
      await h.locator("[data-anker='kraftstoff.lexoffice-streng-abgelehnt']").waitFor({ timeout: 10000 });
      await page.screenshot({ path: path.join(BILDER, `streng-${t}.png`), fullPage: true });
      await f.screenshot({ path: path.join(BILDER, `streng-gefunden-${t}.png`) });
      await karte(page, "Probe Fahrer F").screenshot({ path: path.join(BILDER, `streng-vorab-${t}.png`) });
      await h.screenshot({ path: path.join(BILDER, `streng-nicht-moeglich-${t}.png`) });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      expect(fehler).toEqual([]);
      await ctx.close();
    }
  }, 300000);
});
