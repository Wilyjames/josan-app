// ============================================================
//  M3 (08.12.2026) — « quand un Beleg est déjà dans Lexoffice ça doit être signalé » (kraftstoff:lexoffice_schon_da_1208).
//  Chromium, le VRAI LeitstandBelege (scène buehne-schon-da, magasin démo, supabase.js doublé, aucun réseau) :
//   ① AN : « In Lexoffice ✓ (TB-…, date) » sans bouton ; « Bereits in Lexoffice (Nr …) — nicht erneut gesendet » avec
//      « Doch senden » (formulaire + avertissement, puis RPC) et « Als erledigt markieren » (RPC, la pastille passe au vert) ;
//      « Erneut » d'une unité avec voucher : « Achtung: bereits in Lexoffice » ; « Mit Lexoffice abgleichen » : RPC + message ;
//   ② AUS : rien de neuf à l'écran ; aucune erreur de page ; pas de défilement horizontal à 440 px ;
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
  return { name: "schon-da-doublure", enforce: "pre", resolveId(src, importer) {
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

const oeffnen = async ({ an = true, breite = 440, dunkel = false } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 956 : 900 }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${an ? "an=1&" : ""}${dunkel ? "dunkel=1" : ""}`);
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 90000 });
  await page.locator(".kf-item").first().waitFor({ timeout: 30000 });
  await page.locator("[data-anker='kraftstoff.lexoffice-status']").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const karte = (page, name) => page.locator(".kf-item", { hasText: name }).first();
const rpcs = (page) => page.evaluate(() => window.__rpc.map((r) => r.name));

describe("schon-da · Chromium", () => {
  it("① AN : pastilles, Doch senden, Als erledigt, Erneut avertit, Abgleich", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen({ an: true });
    const a = karte(page, "Probe Fahrer A");
    await expect(a.locator("[data-anker='kraftstoff.lexoffice-status']").innerText()).resolves.toBe("In Lexoffice ✓ (TB-0a1b2c3d4e, 04.12.2026)");
    expect(await a.locator("[data-anker='kraftstoff.lexoffice-freigeben']").count()).toBe(0);
    const b = karte(page, "Probe Fahrer B");
    await expect(b.locator("[data-anker='kraftstoff.lexoffice-status']").innerText()).resolves.toBe("Bereits in Lexoffice (Nr RE-2026-77 · 04.12.2026 · 48,30 €) — nicht erneut gesendet");
    await b.locator("[data-anker='kraftstoff.lexoffice-doch-senden']").click();
    await expect(b.locator("[data-anker='kraftstoff.lexoffice-bereits-warnung']").innerText()).resolves.toContain("ZWEITEN Beleg");
    await b.locator("[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
    await page.waitForFunction(() => window.__rpc.some((r) => r.name === "kraftstoff_lexoffice_doch_senden"));
    await b.locator("[data-anker='kraftstoff.lexoffice-status']", { hasText: "wird gesendet" }).waitFor({ timeout: 10000 });
    const c = karte(page, "Probe Fahrer C");
    await expect(c.locator("[data-anker='kraftstoff.lexoffice-status']").innerText()).resolves.toMatch(/als erledigt markiert ✓$/);
    expect(await c.locator("button").filter({ hasText: /Doch senden|erledigt/ }).count()).toBe(0);
    const e = karte(page, "Probe Fahrer E");
    await expect(e.locator("[data-anker='kraftstoff.lexoffice-im-lexoffice']").innerText()).resolves.toBe("In Lexoffice ✓ (TB-4e5f6a7b8c, 04.12.2026)");
    await e.locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await expect(e.locator("[data-anker='kraftstoff.lexoffice-bereits-warnung']").innerText()).resolves.toMatch(/^Achtung: bereits in Lexoffice/);
    const d = karte(page, "Probe Fahrer D");
    await expect(d.locator("[data-anker='kraftstoff.lexoffice-abgleich']").innerText()).resolves.toMatch(/^Mit Lexoffice abgeglichen: nicht vorhanden/);
    await page.locator("[data-anker='kraftstoff.lexoffice-abgleichen']").click();
    await expect(page.locator("[data-anker='kraftstoff.lexoffice-abgleich-meldung']").innerText()).resolves.toMatch(/^Abgleich gestartet \(1 Beleg\)/);
    expect(await rpcs(page)).toEqual(["kraftstoff_lexoffice_doch_senden", "kraftstoff_lexoffice_abgleichen"]);
    // « Als erledigt markieren » sur une scène neuve (B encore ouverte)
    const p2 = await oeffnen({ an: true });
    await karte(p2.page, "Probe Fahrer B").locator("[data-anker='kraftstoff.lexoffice-erledigt']").click();
    await karte(p2.page, "Probe Fahrer B").locator("[data-anker='kraftstoff.lexoffice-status'][data-wert='gruen']").waitFor({ timeout: 10000 });
    expect(await rpcs(p2.page)).toEqual(["kraftstoff_lexoffice_erledigt"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect([...fehler, ...p2.fehler]).toEqual([]);
    await p2.ctx.close();
    await ctx.close();
  }, 240000);

  it("② AUS : rien de neuf à l'écran", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen({ an: false });
    const txt = await page.locator(".content").innerText();
    for (const t of ["In Lexoffice ✓", "Bereits in Lexoffice", "Mit Lexoffice abgleichen", "Doch senden", "abgeglichen"]) expect(txt).not.toContain(t);
    await expect(karte(page, "Probe Fahrer A").locator("[data-anker='kraftstoff.lexoffice-status']").innerText()).resolves.toBe("an Lexoffice gesendet");
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 120000);

  it("③ captures 440 / 1280, clair / sombre (BANC_BILDER)", async () => {
    if (grund || !BILDER) return;
    fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [440, 1280]) for (const dunkel of [false, true]) {
      const t = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      const { page, ctx, fehler } = await oeffnen({ an: true, breite, dunkel });
      await karte(page, "Probe Fahrer B").locator("[data-anker='kraftstoff.lexoffice-doch-senden']").click();
      await karte(page, "Probe Fahrer E").locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
      await page.screenshot({ path: path.join(BILDER, `schon-da-${t}.png`), fullPage: true });
      await page.locator("[data-anker='kraftstoff.lexoffice-abgleich-block']").screenshot({ path: path.join(BILDER, `schon-da-abgleich-${t}.png`) });
      expect(fehler).toEqual([]);
      await ctx.close();
    }
  }, 300000);
});
