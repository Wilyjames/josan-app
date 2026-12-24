// ============================================================
//  M3 (12.12.2026) — kraftstoff:lexoffice_tab_1212, Chromium, le VRAI KraftstoffLeitstand (scène buehne-lexoffice-tab-1212,
//  magasin démo, supabase.js doublé pour le module kraftstoff, aucun réseau, aucun appel Lexoffice) :
//   ① AN : l'onglet « Lexoffice » (Bereich Belege & Geld) ; les nombres par état ; chaque compartiment tient ses lignes ;
//      Freigabe depuis l'onglet (RPC d'hier) ; « Als erledigt » ; le filtre ; le renvoi d'une carte Belege ouvre l'onglet
//      sur ce Beleg ; dans Belege, plus aucun geste Lexoffice ;
//   ② AUS : pas d'onglet, les cartes Belege d'hier (pastilles et « An Lexoffice freigeben ») ;
//   ③ 390 et 1440 : aucune erreur de page, pas de défilement horizontal ; vide et chargement ;
//   ④ BANC_BILDER=<dossier> : captures AN / AUS à 1440 et 390 (deviceScaleFactor 1). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(ICI, "../../../..");
const STUB = path.join(ICI, "buehne-lexoffice-tab-1212", "supabase-stub.js");
const SEITE = "/src/modules/kraftstoff/__tests__/buehne-lexoffice-tab-1212/lxtab.html";
const BILDER = process.env.BANC_BILDER || "";
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));

function doublure() {
  return { name: "lxtab-doublure", enforce: "pre", resolveId(src, importer) {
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

const oeffnen = async ({ an = true, breite = 1440, dunkel = false, extra = "" } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: dunkel ? "dark" : "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${an ? "an=1&" : ""}${dunkel ? "dunkel=1&" : ""}${extra}`, { timeout: 300000 });   // Vite transforme la maison au 1er passage
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 120000 });
  await page.locator(".kf-reiter").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const reiter = (page, anker) => page.locator(`[data-anker='kraftstoff.reiter-${anker}']`);
// les onglets d'un Bereich ne se montrent que dans ce Bereich : d'abord la pastille « Belege & Geld », puis l'onglet
const zu = async (page, anker) => { await page.locator("[data-anker='kraftstoff.bereich-belege']").click(); await reiter(page, anker).click(); };
const tabOeffnen = async (page) => {
  await zu(page, "lexoffice");
  await page.locator("[data-anker='kraftstoff.lexoffice-tab'] .kflx-zeile").first().waitFor({ timeout: 30000 });
};
const ueberlauf = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const fach = (page, id) => page.locator(`[data-anker='kraftstoff.lexoffice-tab-fach-${id}']`);
const namen = async (page, id) => (await fach(page, id).locator(".kflx-z-name").allInnerTexts()).map((n) => n.replace(/(\d)\s*teil/i, "$1 Teil").replace(/\s+/g, " ").trim());
const bild = async (page, name, voll = true) => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, name), fullPage: voll }); } };

describe("kraftstoff:lexoffice_tab_1212 · Chromium", () => {
  it("① AN 1440 : onglet, nombres, compartiments, gestes ; Belege sans geste Lexoffice", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 1440 });
    // l'onglet est dans le Bereich Belege & Geld, avec le nombre de ce qui demande un geste (bereit 3, fehler 2, bereits 1)
    expect(await reiter(page, "lexoffice").getAttribute("data-gruppe")).toBe("belege");
    await zu(page, "belege");
    await page.locator(".kf-item").first().waitFor({ timeout: 30000 });
    await page.locator("[data-anker='kraftstoff.lexoffice-verweis']").first().waitFor({ timeout: 30000 });
    await expect(reiter(page, "lexoffice").innerText()).resolves.toMatch(/Lexoffice\s*6$/);
    // ③ séparation : dans Belege, aucun geste Lexoffice — seulement les renvois
    for (const a of ["lexoffice-status", "lexoffice-freigeben", "lexoffice-erledigt", "lexoffice-doch-senden", "lexoffice-abgleich-block", "lexoffice-schluessel", "lexoffice-zeile"])
      expect(await page.locator(`[data-anker='kraftstoff.${a}']`).count(), a).toBe(0);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-verweis']").count()).toBe(12);
    await bild(page, "an-1440-belege.png", false);
    // le renvoi de Testfahrer 05 ouvre l'onglet sur sa ligne
    await page.locator(".kf-item", { hasText: "Testfahrer 05" }).first().locator("[data-anker='kraftstoff.lexoffice-verweis']").click();
    await page.locator(".kflx-zeile[data-fokus='ja']").waitFor({ timeout: 10000 });
    await expect(page.locator(".kflx-zeile[data-fokus='ja'] .kflx-z-name").innerText()).resolves.toBe("Testfahrer 05");
    expect(await page.locator(".kflx-zeile[data-fokus='ja']").getAttribute("data-fach")).toBe("fehler");
    // les nombres par état
    const z = async (id) => Number(await page.locator(`[data-anker='kraftstoff.lexoffice-tab-zahl-${id}'] .kflx-kachel-n`).innerText());
    expect({ bereit: await z("bereit"), versand: await z("versand"), fehler: await z("fehler"), bereits: await z("bereits"), gesendet: await z("gesendet"), abgelegt: await z("abgelegt") })
      .toEqual({ bereit: 3, versand: 1, fehler: 2, bereits: 1, gesendet: 5, abgelegt: 1 });
    // chaque compartiment tient ses lignes
    expect((await namen(page, "bereit")).sort()).toEqual(["Testfahrer 01", "Testfahrer 02", "Testfahrer 03 Teil 2"]);
    expect(await namen(page, "versand")).toEqual(["Testfahrer 04"]);
    expect((await namen(page, "fehler")).sort()).toEqual(["Testfahrer 05", "Testfahrer 06"]);
    expect(await namen(page, "bereits")).toEqual(["Testfahrer 07"]);
    expect((await namen(page, "gesendet")).sort()).toEqual(["Testfahrer 03 Teil 1", "Testfahrer 08", "Testfahrer 09", "Testfahrer 10", "Testfahrer 12"].sort());
    // gesendet : date, numéro, id du voucher
    const g8 = fach(page, "gesendet").locator(".kflx-zeile", { hasText: "Testfahrer 08" });
    await expect(g8.locator("[data-anker='kraftstoff.lexoffice-tab-gesendet-am']").innerText()).resolves.toBe("11.12.2026, 16:42");
    await expect(g8.locator("[data-anker='kraftstoff.lexoffice-tab-belegnummer']").innerText()).resolves.toBe("TB-8c2e5a9d01");
    await expect(g8.locator("[data-anker='kraftstoff.lexoffice-tab-kennung-in-lexoffice']").innerText()).resolves.toBe("5f0c08a2-7d41-4c8e-9b1a-3e2d6c089f10");
    // fehler : le motif en clair, la reprise
    const f6 = fach(page, "fehler").locator(".kflx-zeile", { hasText: "Testfahrer 06" });
    await expect(f6.locator("[data-anker='kraftstoff.lexoffice-tab-grund']").innerText()).resolves.toBe("Lexoffice lehnt den Beleg ab. Bitte die Angaben prüfen");
    await expect(f6.locator("[data-anker='kraftstoff.lexoffice-freigeben']").innerText()).resolves.toBe("Erneut an Lexoffice freigeben");
    const f5 = fach(page, "fehler").locator(".kflx-zeile", { hasText: "Testfahrer 05" });
    await expect(f5.locator("[data-anker='kraftstoff.lexoffice-tab-grund']").innerText()).resolves.toBe("Lexoffice hat nicht geantwortet. Vor dem nächsten Versuch wird geprüft, ob der Beleg schon angekommen ist");
    // bereits : « Als erledigt markieren » (+ « Doch senden » sans la clé streng)
    const b7 = fach(page, "bereits").locator(".kflx-zeile", { hasText: "Testfahrer 07" });
    expect(await b7.locator("[data-anker='kraftstoff.lexoffice-erledigt']").count()).toBe(1);
    // un Beleg à deux Teile : chaque ligne ne porte que le geste de SON Teil
    const t3 = fach(page, "bereit").locator(".kflx-zeile", { hasText: "Testfahrer 03" });
    expect(await t3.locator("button").count()).toBe(1);
    expect(await fach(page, "gesendet").locator(".kflx-zeile", { hasText: "Testfahrer 03" }).locator("button").count()).toBe(0);
    // « abgelegt » replié
    expect(await page.locator("details[data-anker='kraftstoff.lexoffice-tab-fach-abgelegt']").getAttribute("open")).toBe(null);
    // les outils d'hier, en pied
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-tab-werkzeuge'] [data-anker='kraftstoff.lexoffice-abgleich-block']").count()).toBe(1);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-tab-werkzeuge'] [data-anker='kraftstoff.lexoffice-schluessel']").count()).toBe(1);
    expect(await ueberlauf(page)).toBeLessThanOrEqual(0);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator(".kflx-zeile[data-fokus='ja']").evaluate((el) => el.blur());
    await bild(page, "an-1440-lexoffice.png");
    // Freigabe depuis l'onglet : le formulaire d'hier, puis la RPC d'hier ; la ligne passe « Im Versand »
    const b1 = fach(page, "bereit").locator(".kflx-zeile", { hasText: "Testfahrer 01" });
    await b1.locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await b1.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor();
    await bild(page, "an-1440-freigabe-formular.png");
    await b1.locator("[data-anker='kraftstoff.lexoffice-freigeben'][data-wert='bestaetigen']").click();
    await page.waitForFunction(() => window.__rpc.some((r) => r.name === "kraftstoff_lexoffice_freigeben" && r.args.p_beleg_id === "bl-1"));
    await fach(page, "versand").locator(".kflx-zeile", { hasText: "Testfahrer 01" }).waitFor({ timeout: 10000 });
    // « Als erledigt markieren » : la RPC d'hier ; la ligne passe « Gesendet » (erledigt)
    await b7.locator("[data-anker='kraftstoff.lexoffice-erledigt']").click();
    await page.waitForFunction(() => window.__rpc.some((r) => r.name === "kraftstoff_lexoffice_erledigt"));
    await fach(page, "gesendet").locator(".kflx-zeile", { hasText: "Testfahrer 07" }).waitFor({ timeout: 10000 });
    // aucune autre porte que celles d'hier
    expect([...new Set(await page.evaluate(() => window.__rpc.map((r) => r.name)))].sort()).toEqual(["kraftstoff_lexoffice_erledigt", "kraftstoff_lexoffice_freigeben", "lexoffice_schluessel_status"]);
    expect(await page.evaluate(() => (window.__invoke || []).length)).toBe(0);
    // le filtre
    await page.locator("[data-anker='kraftstoff.lexoffice-tab-zahl-fehler']").click();
    expect(await page.locator(".kflx-fach").count()).toBe(1);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-tab-zahl-fehler']").getAttribute("aria-pressed")).toBe("true");
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 900000);

  it("② AUS : pas d'onglet Lexoffice, les cartes Belege d'hier (pastilles, Freigabe, Abgleich)", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen({ an: false, breite: 1440 });
    expect(await reiter(page, "lexoffice").count()).toBe(0);
    await zu(page, "belege");
    await page.locator("[data-anker='kraftstoff.lexoffice-status']").first().waitFor({ timeout: 30000 });
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-verweis']").count()).toBe(0);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-freigeben']").count()).toBeGreaterThan(0);
    expect(await page.locator("[data-anker='kraftstoff.lexoffice-abgleich-block']").count()).toBe(1);
    expect(await page.locator("[data-kf-lx]").count()).toBe(0);
    expect(await ueberlauf(page)).toBeLessThanOrEqual(0);
    await bild(page, "aus-1440-belege.png", false);
    expect(fehler).toEqual([]);
    await ctx.close();
  }, 900000);

  it("③ 390 : AN (onglet, Belege, formulaire) et AUS — aucune erreur, aucun débordement", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen({ an: true, breite: 390 });
    await tabOeffnen(page);
    expect(await ueberlauf(page)).toBeLessThanOrEqual(0);
    await bild(page, "an-390-lexoffice.png");
    const b6 = fach(page, "fehler").locator(".kflx-zeile", { hasText: "Testfahrer 06" });
    await b6.locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await b6.locator("[data-anker='kraftstoff.lexoffice-freigabe-frage']").waitFor();
    expect(await ueberlauf(page)).toBeLessThanOrEqual(0);
    await b6.scrollIntoViewIfNeeded();
    await bild(page, "an-390-formular.png", false);
    await zu(page, "belege");
    await page.locator("[data-anker='kraftstoff.lexoffice-verweis']").first().waitFor({ timeout: 30000 });
    expect(await ueberlauf(page)).toBeLessThanOrEqual(0);
    await bild(page, "an-390-belege.png", false);
    expect(fehler).toEqual([]);
    await ctx.close();
    const aus = await oeffnen({ an: false, breite: 390 });
    await zu(aus.page, "belege");
    await aus.page.locator("[data-anker='kraftstoff.lexoffice-status']").first().waitFor({ timeout: 30000 });
    expect(await ueberlauf(aus.page)).toBeLessThanOrEqual(0);
    await bild(aus.page, "aus-390-belege.png", false);
    expect(aus.fehler).toEqual([]);
    await aus.ctx.close();
  }, 900000);

  it("④ vide, chargement, sombre", async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const leer = await oeffnen({ an: true, breite: 1440, extra: "leer=1" });
    await zu(leer.page, "lexoffice");
    await leer.page.locator("[data-anker='kraftstoff.lexoffice-tab-leer']").waitFor({ timeout: 30000 });
    await bild(leer.page, "an-1440-leer.png", false);
    expect(leer.fehler).toEqual([]);
    await leer.ctx.close();
    const lang = await oeffnen({ an: true, breite: 390, extra: "langsam=1" });
    await zu(lang.page, "lexoffice");
    await lang.page.locator("[data-anker='kraftstoff.lexoffice-tab-laedt']").waitFor({ timeout: 30000 });
    expect(await ueberlauf(lang.page)).toBeLessThanOrEqual(0);
    await bild(lang.page, "an-390-laedt.png", false);
    expect(lang.fehler).toEqual([]);
    await lang.ctx.close();
    const dunkel = await oeffnen({ an: true, breite: 1440, dunkel: true });
    await tabOeffnen(dunkel.page);
    await bild(dunkel.page, "an-1440-lexoffice-dunkel.png");
    expect(dunkel.fehler).toEqual([]);
    await dunkel.ctx.close();
  }, 900000);
});
