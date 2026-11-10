// ============================================================
//  11.11.2026 · REVUE DU DOMAINE « durchfuehrung » (REV-DF-1111) — R2
//  UNE AUSFALLSCHICHT PAYÉE CONSTATÉE N'EST PAS UNE CONTRADICTION.
//
//  Une « Ausfallschicht bezahlt » reste dans la liste de travail (logic.js,
//  `istAbgesagt` — « le constat commande la paie ») : l'Einsatzleitung la
//  constate « ✓ Durchgeführt » pour la sortir de la liste. Le board passait
//  alors l'horaire du PLAN comme heures RÉELLES à `widersprueche` : chaque
//  Ausfall payée constatée affichait « Status „Ausfallschicht bezahlt“, aber
//  2 Mitarbeiter mit Zeiten erfasst » — alors que personne n'avait saisi une
//  seule minute. La contradiction (famille 08, S185) parle d'heures SAISIES :
//  seule une Ist-Zeit confirmée (`st:"ok"`) la lève.
//
//  R4 · LE VERROU ANTI-DOUBLE-TAP EST PAR LIGNE, PAS PAR ÉCRAN (suite de
//  MOD-DF-1111 ④ ⑧). Le verrou de l'audit était UN SEUL pour tout l'écran :
//  « ✓ Durchgeführt » sur Eins puis, pendant l'écriture, sur Zwei — le second
//  tap était avalé sans un mot (bouton sans effet). Idem 🟢 anwesend dans la
//  Präsenz-Kontrolle. Le second tap sur la MÊME ligne reste, lui, sans effet.
//  Le vrai écran (browser/bank.jsx), des données inventées, aucun réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/durchfuehrung/__tests__/browser/bank.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function alleKonstatieren(param) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1"
    || r.request().url().startsWith("data:") ? r.continue() : r.abort()));
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-anker="df.alle-bestaetigen"]', { timeout: 90000 });
  await page.locator('[data-anker="df.alle-bestaetigen"]').click();
  await page.waitForFunction(() => window.__bank.fragen.length > 0, null, { timeout: 15000 });
  await page.evaluate(() => window.__bank.antworte(true));
  await page.waitForFunction(() => window.__bank.toasts.length > 0, null, { timeout: 15000 });
  await page.waitForTimeout(500);
  return page;
}
const widerspruchText = (page) => page.evaluate(() =>
  (document.querySelector('[data-anker="df.widersprueche"]') || {}).innerText || "");

describe("R2 · Ausfallschicht bezahlt, constatée « durchgeführt »", () => {
  it("sans aucune Ist-Zeit saisie : pas de contradiction « mit Zeiten erfasst »", async () => {
    const page = await alleKonstatieren("tagstatus=" + encodeURIComponent("Ausfallschicht bezahlt"));
    expect(await page.locator('[data-anker="df.zeile"]').count()).toBe(0);   // filtre « offen » : tout est constaté
    expect(await widerspruchText(page)).not.toContain("Ausfallschicht");
    await page.close();
  }, 120000);

  it("avec une Ist-Zeit CONFIRMÉE : la contradiction se montre toujours", async () => {
    const page = await alleKonstatieren("ist=ok&tagstatus=" + encodeURIComponent("Ausfallschicht bezahlt"));
    expect(await widerspruchText(page)).toContain("Ausfallschicht bezahlt");
    await page.close();
  }, 120000);

  it("Schicht normale « Erfolgreich » : rien ne change", async () => {
    const page = await alleKonstatieren("tagstatus=Erfolgreich");
    expect(await widerspruchText(page)).toBe("");
    await page.close();
  }, 120000);
});

async function oeffnen(param = "") {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route("**/*", (r) => (new URL(r.request().url()).hostname === "127.0.0.1"
    || r.request().url().startsWith("data:") ? r.continue() : r.abort()));
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-anker="df.zeile"]', { timeout: 90000 });
  await page.waitForSelector(".pkx-card", { timeout: 30000 });
  return page;
}

describe("R4 · deux lignes différentes, tapées coup sur coup", () => {
  it("board : « ✓ Durchgeführt » sur deux personnes — les deux sont constatées", async () => {
    const page = await oeffnen();
    await page.evaluate(() => { for (const b of document.querySelectorAll('[data-anker="df.durchgefuehrt"]')) b.click(); });
    await page.waitForFunction(() => window.__bank.toasts.length >= 2, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    const log = await page.evaluate(() => window.__bank.verlauf());
    expect(log.filter((x) => x.aktion === "durchfuehrung_durchgefuehrt").map((x) => x.ref.name).sort())
      .toEqual(["Erfundene Zwei", "Erfundener Eins"]);
    await page.close();
  }, 120000);

  it("board : le second tap sur la MÊME ligne reste sans effet", async () => {
    const page = await oeffnen();
    await page.locator('[data-anker="df.durchgefuehrt"]').first().evaluate((b) => { b.click(); b.click(); });
    await page.waitForFunction(() => window.__bank.toasts.length > 0, null, { timeout: 15000 });
    await page.waitForTimeout(500);
    expect((await page.evaluate(() => window.__bank.verlauf())).length).toBe(1);
    await page.close();
  }, 120000);

  it("Präsenz : 🟢 anwesend sur deux personnes — les deux sont écrites", async () => {
    const page = await oeffnen();
    await page.evaluate(() => { const b = [...document.querySelectorAll(".anw")].filter((x) => x.textContent.includes("anwesend") && !x.textContent.includes("abwesend")); b.forEach((x) => x.click()); });
    await page.waitForFunction(() => window.__bank.anwRufe.length >= 2, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    expect((await page.evaluate(() => window.__bank.anwRufe)).length).toBe(2);
    await page.close();
  }, 120000);
});
