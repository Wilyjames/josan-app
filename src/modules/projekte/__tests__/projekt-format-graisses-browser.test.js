// ============================================================
//  M11 · V-C2-6 (M10 équipe C, transmis par M3 le 04.12) — « au plus 2 graisses par carte », mesuré carte par carte
//  dans le navigateur, sur la scène du format (browser/projekt-format.html : VRAI ProjekteBereich, VRAIE feuille,
//  données INVENTÉES). Les cartes de M11 seulement : liste / Register / Preiskatalog, et dans le projet LV & Lose,
//  Baustellen, SOLL, Verlauf, Nachtrag-Kandidaten, Nachträge. L'en-tête du projet, Machbarkeit, LN-Modus, LN-Versand : M12.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/projekt-format.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const MEINE = '[data-pj-karte],[data-anker="projekte.baustellen"],[data-anker="projekte.soll"],[data-anker="projekte.verlauf"],[data-anker="projekte.nachtrag-kandidaten"],[data-anker="projekte.nachtraege"]';
const messen = (meine) => {
  const karten = [...document.querySelectorAll("section.sec")].filter((s) => s.getBoundingClientRect().height > 0 && (s.matches("[data-testid=lv-lose]") || s.querySelector(`:scope>.sec-h>.sec-t:is(${meine})`)));
  return karten.map((k) => {
    const g = new Set();
    for (const e of k.querySelectorAll("*")) {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest(".pj-knopf-t")) continue;
      g.add(getComputedStyle(e).fontWeight);
    }
    return { titel: (k.querySelector(".sec-t") || {}).textContent || k.dataset.testid, graisses: [...g].sort() };
  });
};

describe("V-C2-6 : au plus 2 graisses par carte (cartes de M11)", () => {
  it("les règles des deux graisses sont toutes bornées à .rf-qm-projekte (revue train 18)", async () => {
    const { PROJEKT_FORMAT_CSS } = await import("../../../styles/projektFormat.js");
    const regeln = PROJEKT_FORMAT_CSS.split("\n").filter((z) => /\{font-weight:(400|600)\}$/.test(z) && z.includes("section.sec:has("));
    expect(regeln.length).toBe(2);
    for (const r of regeln) { let sel0 = r.slice(0, r.lastIndexOf("{")); while (/\([^()]*\)/.test(sel0)) sel0 = sel0.replace(/\([^()]*\)/g, "");
      for (const sel of sel0.split(",")) expect(sel.trim().startsWith(".shell .rf-qm-projekte "), sel.slice(0, 60)).toBe(true); }
  });
  for (const dunkel of [false, true]) for (const breite of [1280, 390]) it(`${breite} ${dunkel ? "sombre" : "clair"}`, async () => {
    const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}${SEITE}?p=p-t51&dark=${dunkel ? 1 : 0}`);
    await page.waitForSelector("[data-pj-zentrale]", { timeout: 90000 });
    const reiter = async (l) => { await page.locator("[data-pj-zentrale] button", { hasText: l }).filter({ visible: true }).first().click(); await page.waitForTimeout(300); };
    const alle = [];
    alle.push(...await page.evaluate(messen, MEINE));
    await reiter("Baustellen-Register"); alle.push(...await page.evaluate(messen, MEINE));
    await reiter("Preiskatalog"); alle.push(...await page.evaluate(messen, MEINE));
    await reiter("Projekte & Nachträge");
    await page.locator(".kf-item-t, .kf-item b, .kf-liste b", { hasText: "Maßnahme T51 (erfunden)" }).filter({ visible: true }).first().click();
    await page.waitForSelector('[data-anker="projekte.soll"]', { timeout: 30000 }); await page.waitForTimeout(300);
    alle.push(...await page.evaluate(messen, MEINE));
    await page.close();
    expect(fehler).toEqual([]);
    expect(alle.length, "les cartes de M11 sont toutes mesurées").toBeGreaterThanOrEqual(8);
    expect(alle.filter((k) => k.graisses.length > 2).map((k) => k.titel + ":" + k.graisses.join("/")), "cartes à plus de 2 graisses").toEqual([]);
  }, 180000);
});
