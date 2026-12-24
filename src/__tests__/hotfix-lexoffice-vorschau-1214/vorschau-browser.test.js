// ============================================================
//  AUTO-GELD (14.12.2026) HOTFIX — « Vor dem Senden prüfen » dans Chromium : le VRAI KraftstoffLeitstand, onglet Lexoffice
//  (scène buehne/, magasin démo, supabase.js doublé, AUCUN réseau, aucun appel Lexoffice).
//   ① AN : « An Lexoffice freigeben » ouvre la feuille, AUCUNE rpc au clic ; tout ce qui part y est ; un champ changé
//      porte « geändert · vorher » ; « Abbrechen » n'appelle rien ; « An Lexoffice senden » → kraftstoff_lexoffice_vorschau_senden
//      avec exactement ce qui a été réglé ; la phrase claire de l'Abgleich ; pas de défilement horizontal (390 et 1440)
//   ② AUS : le formulaire d'hier en place, la phrase d'hier, la feuille jamais montée, la rpc d'hier
//   ③ BANC_BILDER=<dossier> : captures 390 / 1440, clair / sombre, AUS / AN (liste, feuille ouverte, champ modifié), échelle 2.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(ICI, "../../..");
const STUB = path.join(ICI, "buehne", "supabase-stub.js");
const SEITE = "/src/__tests__/hotfix-lexoffice-vorschau-1214/buehne/vorschau.html";
const BILDER = process.env.BANC_BILDER || "";
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

function doublure() {
  return { name: "vorschau-doublure", enforce: "pre", resolveId(src, importer) {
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

const oeffnen = async ({ an = true, breite = 1440, dunkel = false } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: BILDER ? 2 : 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${an ? "an=1&" : ""}${dunkel ? "dunkel=1" : ""}`, { timeout: 300000 });
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 120000 });
  await page.locator(".kf-reiter").first().waitFor({ timeout: 30000 });
  await page.locator("[data-anker='kraftstoff.bereich-belege']").click();
  await page.locator("[data-anker='kraftstoff.reiter-lexoffice']").click();
  await page.locator("[data-anker='kraftstoff.lexoffice-tab'] .kflx-zeile").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const ueberlauf = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const zeile = (page, name) => page.locator(".kflx-zeile", { hasText: name }).first();
const bild = async (page, name, voll = false) => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, name), fullPage: voll }); } };
const blatt = (page) => page.locator("[data-anker='kraftstoff.lexoffice-vorschau']");

describe("HOTFIX · Vor dem Senden prüfen · Chromium", () => {
  for (const breite of [1440, 390]) {
    for (const dunkel of [false, true]) {
      const tag = `${breite}-${dunkel ? "dunkel" : "hell"}`;
      it(`① AN ${tag} : la feuille, rien n'est envoyé au clic ; geändert ; Abbrechen ; Senden exact`, async () => {
        if (grund) throw new Error("Chromium/Vite : " + grund);
        const { page, ctx, fehler } = await oeffnen({ an: true, breite, dunkel });
        const z = zeile(page, "Testfahrer 01");
        await expect(z.locator(".kflx-z-hinweise").innerText()).resolves.toMatch(/Noch nicht in Lexoffice — wird beim Senden angelegt \(geprüft /);
        expect(await ueberlauf(page)).toBeLessThanOrEqual(0);
        await bild(page, `an-${tag}-liste.png`);
        await z.locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
        await blatt(page).waitFor();
        expect(await page.evaluate(() => window.__rpc.filter((r) => /lexoffice_(freigeben|vorschau)/.test(r.name)).length), "aucun envoi au clic").toBe(0);
        const t = await blatt(page).innerText();
        for (const s of ["Vor dem Senden prüfen", "Name der Person in Lexoffice", "Belegdatum", "Leistungsdatum", "Bruttobetrag (€)", "MwSt-Satz",
          "MwSt-Betrag (€)", "Nettobetrag (€)", "Kategorie in Lexoffice", "Person / Kostenstelle", "Belegnummer in Lexoffice", "TB-01a1b2c3d4", "1 Anhang",
          "An Lexoffice senden", "Abbrechen", "Fälligkeit (optional)", "In die Bemerkung übernehmen", "Fahrtkosten MA (wie bisher)"]) expect(t, s).toContain(s);
        await page.locator(".glv-bild").first().waitFor({ timeout: 10000 });
        expect(await page.locator("select, input[type=time]").count()).toBe(0);
        expect(await page.evaluate(() => { const m = document.querySelector(".modal.glv"); return m.scrollWidth - m.clientWidth; })).toBeLessThanOrEqual(0);
        await bild(page, `an-${tag}-blatt.png`);
        // Abbrechen : rien
        await page.locator("[data-anker='kraftstoff.lexoffice-vorschau-abbrechen']").click();
        expect(await blatt(page).count()).toBe(0);
        expect(await page.evaluate(() => window.__rpc.filter((r) => /lexoffice_(freigeben|vorschau)/.test(r.name)).length)).toBe(0);
        // rouvrir, changer, voir « geändert », envoyer
        await z.locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
        await blatt(page).waitFor();
        const brutto = blatt(page).locator("[data-feld='brutto'] input");
        await brutto.fill("47,90");
        await blatt(page).locator("[data-feld='bemerkung'] input").fill("Diesel Baustelle Ost, Woche 49");
        await blatt(page).locator("[data-anker='kraftstoff.lexoffice-vorschau-satz'][data-wert='7']").click();
        await blatt(page).locator("[data-anker='kraftstoff.lexoffice-vorschau-kategorie']").click();
        await blatt(page).locator("[data-anker='kraftstoff.lexoffice-vorschau-kategorie-option']", { hasText: "Kraftstoff" }).click();
        await expect(blatt(page).locator("[data-feld='person']").innerText()).resolves.toContain("Person: ");
        await expect(blatt(page).locator("[data-feld='brutto'] [data-anker='kraftstoff.lexoffice-vorschau-geaendert']").innerText()).resolves.toBe("geändert · vorher: 48,30 €");
        await expect(blatt(page).locator("[data-feld='steuer'] input").inputValue()).resolves.toBe("3,13");
        await expect(blatt(page).locator("[data-anker='kraftstoff.lexoffice-vorschau-netto']").innerText()).resolves.toBe("44,77");
        await blatt(page).locator("[data-feld='brutto']").scrollIntoViewIfNeeded();
        await bild(page, `an-${tag}-geaendert.png`);
        await page.locator("[data-anker='kraftstoff.lexoffice-vorschau-senden']").click();
        await page.waitForFunction(() => window.__rpc.some((r) => r.name === "kraftstoff_lexoffice_vorschau_senden"));
        const r = await page.evaluate(() => window.__rpc.find((x) => x.name === "kraftstoff_lexoffice_vorschau_senden").args);
        expect(r).toEqual({ p_beleg_id: "bl-1", p_teil_id: null, p_bezeichnung: "Testfahrer 01", p_betrag: 47.9,
          p_werte: { mwst_satz: 7, kategorie_id: "5e6f7a8b-2222-4333-8444-555566667777", bemerkung: r.p_werte.bemerkung } });
        expect(r.p_werte.bemerkung).toMatch(/^Diesel Baustelle Ost, Woche 49 · Person: \S/);
        expect(await page.evaluate(() => window.__rpc.some((x) => x.name === "kraftstoff_lexoffice_freigeben"))).toBe(false);
        await blatt(page).waitFor({ state: "detached", timeout: 10000 });
        expect(await page.evaluate(() => (window.__invoke || []).length), "aucun appel de la fonction de bord").toBe(0);
        expect(fehler).toEqual([]);
        await ctx.close();
      }, 400000);
      it(`② AUS ${tag} : le formulaire d'hier, la phrase d'hier, la rpc d'hier`, async () => {
        if (grund) throw new Error("Chromium/Vite : " + grund);
        const { page, ctx, fehler } = await oeffnen({ an: false, breite, dunkel });
        const z = zeile(page, "Testfahrer 01");
        await expect(z.locator(".kflx-z-hinweise").innerText()).resolves.toMatch(/Mit Lexoffice abgeglichen: nicht vorhanden \(/);
        await bild(page, `aus-${tag}-liste.png`);
        await z.locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
        await z.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor();
        expect(await blatt(page).count()).toBe(0);
        await bild(page, `aus-${tag}-formular.png`);
        await z.locator("[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
        await page.waitForFunction(() => window.__rpc.some((r) => r.name === "kraftstoff_lexoffice_freigeben"));
        expect(await page.evaluate(() => window.__rpc.some((x) => x.name === "kraftstoff_lexoffice_vorschau_senden"))).toBe(false);
        expect(await ueberlauf(page)).toBeLessThanOrEqual(0);
        expect(fehler).toEqual([]);
        await ctx.close();
      }, 400000);
    }
  }
});
