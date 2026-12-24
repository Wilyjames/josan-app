// ============================================================
//  24.12.2026 — le Chef : « avant l'envoi c'était possible de bien rogner le Tankbeleg, pourquoi plus maintenant ? »
//  Le VRAI KraftstoffLeitstand dans Chromium, onglet Lexoffice, clés de la production (rognage et feuille d'envoi) :
//   ① jamais rogné : le rognage s'ouvre d'abord, puis la feuille ; la feuille dit ce qui part et propose « Neu zuschneiden » ;
//   ② rogner encore depuis la feuille, Échap ne ferme que le rognage, rien n'est envoyé ; ③ le bloc de la clé Lexoffice est au pied.
//  DONNÉES INVENTÉES, aucun réseau, aucun appel Lexoffice.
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

const oeffnen = async ({ breite = 1440 } = {}) => {
  const mobil = breite < 600;
  const ctx = await browser.newContext({ viewport: { width: breite, height: mobil ? 844 : 900 }, isMobile: mobil, hasTouch: mobil, deviceScaleFactor: BILDER ? 2 : 1,
    locale: "de-DE", timezoneId: "Europe/Berlin", colorScheme: "light", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?an=1&schnitt=1`, { timeout: 300000 });
  await page.waitForFunction(() => window.__fertig === true, null, { timeout: 120000 });
  await page.locator(".kf-reiter").first().waitFor({ timeout: 30000 });
  await page.locator("[data-anker='kraftstoff.bereich-belege']").click();
  await page.locator("[data-anker='kraftstoff.reiter-lexoffice']").click();
  await page.locator("[data-anker='kraftstoff.lexoffice-tab'] .kflx-zeile").first().waitFor({ timeout: 30000 });
  return { page, ctx, fehler };
};
const zeile = (page, name) => page.locator(".kflx-zeile", { hasText: name }).first();
const bild = async (page, name, voll = false) => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, name), fullPage: voll }); } };
const blatt = (page) => page.locator("[data-anker='kraftstoff.lexoffice-vorschau']");

const schnitt = (page) => page.locator("[data-anker='kraftstoff.zuschnitt-dialog']");
const gesendet = (page) => page.evaluate(() => window.__rpc.filter((r) => /lexoffice_(freigeben|vorschau)/.test(r.name)).length);

describe("Rogner depuis la feuille d'envoi · Chromium", () => {
  for (const breite of [1440, 390]) it(`${breite} : rogner avant, rogner encore, rien ne part, la clé est au pied de l'onglet`, async () => {
    if (grund) throw new Error("Chromium/Vite : " + grund);
    const { page, ctx, fehler } = await oeffnen({ breite });
    await zeile(page, "Testfahrer 01").locator("[data-anker='kraftstoff.lexoffice-freigeben']").click();
    await schnitt(page).waitFor();   // ① jamais rogné : d'abord le rognage
    expect(await blatt(page).count()).toBe(0);
    await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']:not([disabled])").click();
    await blatt(page).waitFor();
    const t = await blatt(page).innerText();
    for (const s of ["Original 1", "zugeschnitten (PDF)", "Neu zuschneiden", "An Lexoffice geht nur das zugeschnittene PDF."]) expect(t, s).toContain(s);
    await bild(page, `schnitt-${breite}-blatt.png`);
    const nochmal = blatt(page).locator("[data-anker='kraftstoff.zuschnitt-oeffnen']");
    await nochmal.click(); await page.locator("[data-anker='kraftstoff.zuschnitt-rahmen']").waitFor();
    const oben = await page.evaluate(() => { const b = document.querySelector("[data-anker='kraftstoff.zuschnitt-speichern']").getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !!e && !!e.closest("[data-anker='kraftstoff.zuschnitt-dialog']"); });
    const frei = await page.evaluate(() => ["drehen", "auto", "ganz", "modus"].filter((n) => { const b = document.querySelector(`[data-anker='kraftstoff.zuschnitt-${n}']`).getBoundingClientRect(); const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !(e && e.closest(`[data-anker='kraftstoff.zuschnitt-${n}']`)); }));
    expect(frei, "aucun bouton recouvert").toEqual([]);
    expect(oben, "le bouton « Als PDF speichern » se voit sans défiler, au-dessus de la feuille").toBe(true);
    await bild(page, `schnitt-${breite}-rahmen.png`);
    await page.locator("[data-griff='se']").focus(); await page.keyboard.press("Escape");
    await expect.poll(() => schnitt(page).count()).toBe(0);
    expect(await blatt(page).count(), "la feuille reste").toBe(1);
    await nochmal.click(); await page.locator("[data-anker='kraftstoff.zuschnitt-rahmen']").waitFor();
    const breit = () => page.evaluate(() => document.querySelector("[data-anker='kraftstoff.zuschnitt-rahmen']").style.width);
    const vorher = await breit();
    await page.locator("[data-anker='kraftstoff.zuschnitt-ganz']").click();
    const g = await page.locator("[data-griff='e']").boundingBox();
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await page.mouse.down(); await page.mouse.move(g.x - 40, g.y + g.height / 2, { steps: 4 }); await page.mouse.up();
    expect(await breit()).not.toBe("100.000%"); expect(vorher).toBeTruthy();
    await page.locator("[data-anker='kraftstoff.zuschnitt-speichern']").click();
    await expect.poll(() => schnitt(page).count(), { timeout: 15000 }).toBe(0);
    expect(await blatt(page).count()).toBe(1);
    expect(await gesendet(page), "rien n'est parti").toBe(0);
    await page.locator("[data-anker='kraftstoff.lexoffice-vorschau-senden']").click();
    await expect.poll(() => gesendet(page)).toBe(1);   // une seule fois, seulement au clic
    const s = page.locator("[data-anker='kraftstoff.lexoffice-schluessel']");   // ③
    await s.scrollIntoViewIfNeeded(); expect(await s.locator("[data-anker='kraftstoff.lexoffice-schluessel-feld']").isVisible()).toBe(true);
    await bild(page, `schnitt-${breite}-schluessel.png`);
    expect(fehler).toEqual([]); await ctx.close();
  }, 240000);
});
