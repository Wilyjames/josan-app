// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « durchfuehrung » (MOD-DF-1111) — LE BANC
//  NAVIGATEUR (Chromium, Vite). Le vrai écran (browser/bank.jsx), des données
//  inventées, aucun réseau hors localhost (toute autre requête est coupée).
//
//  ② le motif d'Ausfall choisi pour UNE personne ne se retrouve pas pré-choisi
//     sur la ligne d'une AUTRE (S-072 : « le motif part vide ») ;
//  ③ un enregistrement REFUSÉ garde la saisie (motif, note, phrase du mois clos) ;
//  ④ deux taps sur « ✓ Durchgeführt » ne font qu'un geste ;
//  ⑤ sortir d'un champ Ist SANS le changer n'écrit rien — et ne libère donc pas
//     pour la paie une Ist-Zeit que personne n'a tranchée ;
//  ⑧ deux taps sur « ✓ Situation bestätigen » ne laissent qu'UNE ligne de Verlauf ;
//  ⑨ une Ist-Zeit à moitié saisie se relit dans son champ ;
//  ⑩ à 360 px, l'écran ne déborde pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/durchfuehrung/__tests__/browser/bank.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(param = "", breite = 1280) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-anker="df.zeile"]', { timeout: 90000 });
  await page.waitForSelector(".pkx-card", { timeout: 30000 });
  return page;
}
const zeile = (page, name) => page.locator('[data-anker="df.zeile"]', { hasText: name });
const toasts = (page) => page.evaluate(() => window.__bank.toasts);
/** Attend la boîte de `frage()` et y répond. */
async function antworte(page, ja, text = "") {
  await page.waitForFunction(() => window.__bank.fragen.length > 0, null, { timeout: 15000 });
  await page.evaluate(([j, t]) => window.__bank.antworte(j, t), [ja, text]);
}
const ruhe = (page) => page.waitForTimeout(400);
/** La liste de choix de la maison (JosanWahl) : le bouton, puis la ligne. */
async function waehle(page, z, wert) {
  await z.locator(".jw-knopf").click();
  await page.locator(`[role="option"][data-wert="${wert}"]`).click();
}
const gewaehlt = (z) => z.locator(".jw-wert").innerText();
const LEER = "— Grund wählen —";

describe("MOD-DF-1111 · le board de la Durchführung, dans le navigateur", () => {
  it("② le motif choisi sur une ligne n'est pas pré-choisi sur la ligne d'un autre", async () => {
    const page = await oeffnen();
    await zeile(page, "Erfundener Eins").locator('[data-anker="df.nicht-durchgefuehrt"]').click();
    await waehle(page, zeile(page, "Erfundener Eins"), "nicht_erschienen");
    // … on se ravise, et on ouvre la ligne de l'AUTRE personne.
    await zeile(page, "Erfundene Zwei").locator('[data-anker="df.nicht-durchgefuehrt"]').click();
    await zeile(page, "Erfundene Zwei").locator(".jw-knopf").waitFor();
    expect(await gewaehlt(zeile(page, "Erfundene Zwei"))).toBe(LEER);
    // Le bouton dit ce qui manque : rien ne part sans motif NOMMÉ pour cette personne.
    expect(await zeile(page, "Erfundene Zwei").locator(".kf-lt-form .bst-ok").isDisabled()).toBe(true);
    await page.close();
  }, 120000);

  it("② « Abbrechen » puis rouvrir : le motif repart vide aussi", async () => {
    const page = await oeffnen();
    const z = zeile(page, "Erfundener Eins");
    await z.locator('[data-anker="df.nicht-durchgefuehrt"]').click();
    await waehle(page, z, "krank");
    await z.locator(".kf-lt-form .linkbtn").click();
    await z.locator('[data-anker="df.nicht-durchgefuehrt"]').click();
    expect(await gewaehlt(z)).toBe(LEER);
    await page.close();
  }, 120000);

  it("③ mois clos, profil sans droit de correction : le refus garde le motif et la note", async () => {
    const page = await oeffnen("zu=1&rolle=lohn");
    const z = zeile(page, "Erfundener Eins");
    await z.locator('[data-anker="df.nicht-durchgefuehrt"]').click();
    await waehle(page, z, "krank");
    await z.locator("textarea").fill("telefonisch um 06:40 abgemeldet");
    await z.locator(".kf-lt-form .bst-ok").click();
    await antworte(page, true);
    await page.waitForFunction(() => window.__bank.toasts.some((t) => t.art === "err"), null, { timeout: 15000 });
    await ruhe(page);
    // Refusé — donc rien n'est écrit…
    expect(await z.locator(".kf-chip").first().innerText()).toContain("Noch nicht festgestellt");
    // … et la personne retrouve ce qu'elle a tapé.
    expect(await z.locator(".jw-knopf").count()).toBe(1);
    expect(await gewaehlt(z)).toBe("Krank gemeldet");
    expect(await z.locator("textarea").inputValue()).toBe("telefonisch um 06:40 abgemeldet");
    await page.close();
  }, 120000);

  it("③ mois clos : la phrase de « Korrektur speichern » survit au refus", async () => {
    const page = await oeffnen("zu=1&rolle=lohn");
    const z = zeile(page, "Erfundener Eins");
    await z.locator('[data-anker="df.durchgefuehrt"]').click();
    await z.locator("textarea").fill("Stundenzettel nachgereicht, vom Kunden gegengezeichnet");
    await z.locator(".kf-lt-form .bst-ok").click();
    await page.waitForFunction(() => window.__bank.toasts.some((t) => t.art === "err"), null, { timeout: 15000 });
    await ruhe(page);
    expect(await z.locator("textarea").count()).toBe(1);
    expect(await z.locator("textarea").inputValue()).toBe("Stundenzettel nachgereicht, vom Kunden gegengezeichnet");
    await page.close();
  }, 120000);

  it("③ l'enregistrement RÉUSSI ferme bien le formulaire (mois ouvert)", async () => {
    const page = await oeffnen();
    const z = zeile(page, "Erfundener Eins");
    await z.locator('[data-anker="df.nicht-durchgefuehrt"]').click();
    await waehle(page, z, "krank");
    await z.locator(".kf-lt-form .bst-ok").click();
    await antworte(page, true);
    await page.locator('[data-anker="df.filter-offen"] + button').click();   // « Alle »
    await page.waitForFunction(() => window.__bank.toasts.some((t) => t.art !== "err"), null, { timeout: 15000 });
    await ruhe(page);
    expect(await zeile(page, "Erfundener Eins").locator(".jw-knopf").count()).toBe(0);
    expect(await zeile(page, "Erfundener Eins").locator(".kf-chip").first().innerText()).toContain("Nicht durchgeführt");
    await page.close();
  }, 120000);

  it("④ deux taps sur « ✓ Durchgeführt » : un seul geste, un seul message", async () => {
    const page = await oeffnen();
    await zeile(page, "Erfundener Eins").locator('[data-anker="df.durchgefuehrt"]')
      .evaluate((b) => { b.click(); b.click(); });
    await page.waitForFunction(() => window.__bank.toasts.length > 0, null, { timeout: 15000 });
    await ruhe(page);
    expect((await toasts(page)).length).toBe(1);
    const log = await page.evaluate(() => window.__bank.verlauf());
    expect(log.filter((x) => x.aktion === "durchfuehrung_durchgefuehrt").length).toBe(1);
    await page.close();
  }, 120000);
});

describe("MOD-DF-1111 · la Präsenz-Kontrolle, dans le navigateur", () => {
  it("⑤ sortir d'un champ Ist sans le changer n'écrit rien — l'Ist « offen » reste à trancher", async () => {
    const page = await oeffnen("ist=offen");
    const bis = page.getByLabel("Ist bis").first();
    expect(await bis.inputValue()).toBe("15:40");
    await bis.focus();
    await page.getByLabel("Ist von").first().focus();   // le champ « bis » perd le focus, inchangé
    await page.locator("body").click({ position: { x: 5, y: 5 } });   // … puis « von », inchangé aussi
    await ruhe(page);
    expect(await page.evaluate(() => window.__bank.istRufe)).toEqual([]);
    await page.close();
  }, 120000);

  it("⑤ une heure réellement changée s'écrit toujours", async () => {
    const page = await oeffnen("ist=offen");
    const bis = page.getByLabel("Ist bis").first();
    await bis.fill("15:10");
    await page.locator("body").click({ position: { x: 5, y: 5 } });
    await page.waitForFunction(() => window.__bank.istRufe.length > 0, null, { timeout: 15000 });
    const rufe = await page.evaluate(() => [window.__bank.istRufe, window.__bank.id(0)]);
    expect(rufe[0].length).toBe(1);
    expect(rufe[0][0].neu[rufe[1]]).toMatchObject({ von: "07:00", bis: "15:10" });
    await page.close();
  }, 120000);

  it("⑧ deux taps sur « ✓ Situation bestätigen » : UNE ligne de Verlauf", async () => {
    const page = await oeffnen("anw=1");
    await page.locator('[data-anker="teamleiter-praesenz-kontrolle"]').evaluate((b) => { b.click(); b.click(); });
    await page.waitForFunction(() => window.__bank.toasts.length > 0, null, { timeout: 15000 });
    await ruhe(page);
    const log = await page.evaluate(() => window.__bank.verlauf());
    expect(log.filter((x) => x.aktion === "kontrolle_bestaetigt").length).toBe(1);
    expect((await toasts(page)).length).toBe(1);
    await page.close();
  }, 120000);

  it("⑧ deux taps sur « 🟢 anwesend » : une écriture, une ligne", async () => {
    const page = await oeffnen();
    await page.locator(".anw").first().evaluate((b) => { b.click(); b.click(); });
    await page.waitForFunction(() => window.__bank.anwRufe.length > 0, null, { timeout: 15000 });
    await ruhe(page);
    expect((await page.evaluate(() => window.__bank.anwRufe)).length).toBe(1);
    const log = await page.evaluate(() => window.__bank.verlauf());
    expect(log.filter((x) => x.aktion === "praesenz_gesetzt").length).toBe(1);
    await page.close();
  }, 120000);

  it("⑨ une Ist-Zeit à moitié saisie se relit dans son champ", async () => {
    const page = await oeffnen("ist=halb");
    expect(await page.getByLabel("Ist von").first().inputValue()).toBe("07:00");
    expect(await page.getByLabel("Ist bis").first().inputValue()).toBe("");
    await page.close();
  }, 120000);

  it("⑩ à 360 px de large, l'écran ne déborde pas ; aucune requête hors localhost", async () => {
    const page = await oeffnen("ist=offen&anw=1", 360);
    await zeile(page, "Erfundener Eins").locator('[data-anker="df.nicht-durchgefuehrt"]').click();
    const [inhalt, fenster] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(inhalt).toBeLessThanOrEqual(fenster);
    expect(fremd).toEqual([]);
    await page.close();
  }, 120000);
});
