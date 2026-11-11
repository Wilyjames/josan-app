// ============================================================
//  11.11.2026 · MOD-AUDIT 6 — UN ENREGISTREMENT REFUSÉ NE JETTE PAS LA SAISIE
//  DE LA GLEISSICHERUNG.
//
//  S093-1 avait tranché : le formulaire reprend les valeurs du magasin « tant
//  que PERSONNE N'A TOUCHÉ au formulaire », et garde la saisie sinon. Mais le
//  bouton « Speichern » levait la marque « touché » AVANT de savoir si
//  l'enregistrement passait. Quand la porte refusait (« Die Audit-Mappe wurde
//  inzwischen geändert » : un collègue venait d'enregistrer la Gleissicherung
//  du même chantier), l'écran relisait la Mappe et REMPLAÇAIT les noms tapés
//  par ceux du collègue. L'auditeur perdait sa saisie sur une erreur.
//
//  Un banc de rendu statique ne clique pas : celui-ci monte le VRAI écran dans
//  Chromium (vite local, mode démo, aucun réseau), comme le banc de dispoteam.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/audit/__tests__/browser/buehne.html";
const NAME = '[data-anker="auditmappe.gleis.person"] input[placeholder="Name"]';
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen() {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE);
  await page.waitForSelector('[data-anker="auditmappe.gleis.hinzufuegen"]', { timeout: 90000 });
  return page;
}
const namen = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((i) => i.value), NAME);
const meldung = (page) => page.evaluate(() => (document.querySelector('[data-anker="auditmappe.meldung"]') || {}).textContent || "");

describe("MOD-AUDIT 6 · la saisie de la Gleissicherung, au navigateur", () => {
  it("la porte REFUSE (« inzwischen geändert ») : le refus se lit, et le nom tapé reste dans le champ", async () => {
    const page = await oeffnen();
    await page.click('[data-anker="auditmappe.gleis.hinzufuegen"]');
    await page.fill(NAME, "Theo Muster");
    await page.evaluate(() => window.__bank.kollege("Fremde Eingabe"));
    await page.click('[data-anker="auditmappe.gleis.speichern"]');
    await page.waitForSelector('[data-anker="auditmappe.meldung"]');
    await page.waitForTimeout(400);
    expect(await meldung(page)).toContain("inzwischen geändert");
    expect(await namen(page)).toEqual(["Theo Muster"]);
    // rien n'a été écrit par-dessus le collègue : le magasin tient SA valeur
    expect(await page.evaluate(() => window.__bank.gespeichert())).toEqual(["Fremde Eingabe"]);
    // et le second « Speichern », sur la version relue, passe
    await page.click('[data-anker="auditmappe.gleis.speichern"]');
    await page.waitForFunction(() => !document.querySelector('[data-anker="auditmappe.meldung"]'));
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.__bank.gespeichert())).toEqual(["Theo Muster"]);
    await page.close();
  }, 120000);

  it("l'enregistrement PASSE : le formulaire reprend ensuite ce que le magasin tient (S093-1 reste vrai)", async () => {
    const page = await oeffnen();
    await page.click('[data-anker="auditmappe.gleis.hinzufuegen"]');
    await page.fill(NAME, "Theo Muster");
    await page.click('[data-anker="auditmappe.gleis.speichern"]');
    await page.waitForFunction(() => /3/.test((document.querySelector('[data-anker="auditmappe.version"]') || {}).textContent || ""));
    expect(await namen(page)).toEqual(["Theo Muster"]);
    // personne ne touche : la valeur d'un collègue arrive et le formulaire la prend
    await page.evaluate(async () => { await window.__bank.kollege("Gerda Muster"); await window.__bank.neuLesen(); });
    await page.waitForFunction((sel) => [...document.querySelectorAll(sel)].some((i) => i.value === "Gerda Muster"), NAME);
    expect(await namen(page)).toEqual(["Gerda Muster"]);
    await page.close();
  }, 120000);
});
