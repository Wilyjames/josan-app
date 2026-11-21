// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, correctif CSS du n°17 statistik:monat_ist_1121, R9 staging M6 bj3n) — BANC ROUGE PUIS VERT.
//  R9 : sous la clé AN, à 390 px, le tableau « Mitarbeiter — Stunden » de Monat & Statistik déborde de son
//  .table-scroll (scrollWidth 357 > clientWidth 336) : la 4e colonne « Ist h » est coupée à droite.
//  Correctif, MÊME clé : sous AN seulement (la table porte « monat-ist » quand la colonne existe), les cellules se
//  resserrent sous 420 px. AUS : la table, ses classes et ses mesures sont celles de la prod.
//  Heures seulement, aucun montant. Morsure : BANC_MORSURE=1. Local seulement, monde de démonstration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const K = "statistik:monat_ist_1121";
const AN = process.env.BANC_MORSURE === "1" ? "aus" : "an";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(width, karte) {
  const ctx = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  try {
    await page.goto(basis + "/?dev=dispo");
    const p = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
    await p.waitFor({ timeout: 180000 }); await p.click();
    await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached", timeout: 120000 });
    await page.evaluate(`import("/src/data/backendFlag.js").then((m) => m._readFromFuerBank(${JSON.stringify(karte)}))`);
    await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-monat']").click());
    await page.waitForFunction(() => [...document.querySelectorAll(".table-scroll th")].some((t) => /Netto h/i.test(t.textContent)), null, { timeout: 60000 });
    await page.waitForTimeout(600);
    return await page.evaluate(() => {
      const th = [...document.querySelectorAll(".table-scroll th")].find((t) => /Netto h/i.test(t.textContent));
      const box = th.closest(".table-scroll"), tbl = th.closest("table");
      const cells = [...tbl.querySelectorAll("td")].map((td) => getComputedStyle(td).padding);
      return { sw: box.scrollWidth, cw: box.clientWidth, kopf: [...tbl.querySelectorAll("thead th")].map((t) => t.textContent.trim()),
        ist: tbl.querySelectorAll("[data-anker='monat.ist-h']").length, klasse: tbl.className, pad: cells[0], zeilen: tbl.querySelectorAll("tbody tr").length,
        euro: /€|EUR/.test(tbl.textContent), body: [document.body.scrollWidth, innerWidth] };
    });
  } finally { await ctx.close(); }
}

describe("n°17 · « Ist h » tient dans son tableau à 390 px (clé « an »)", () => {
  it("390 px : 4 colonnes, aucun débordement du .table-scroll, heures seulement", async () => {
    const m = await messen(390, { [K]: AN });
    expect(m.kopf.length, JSON.stringify(m.kopf)).toBe(4);
    expect(m.ist).toBeGreaterThan(0);
    expect(m.euro).toBe(false);
    expect(m.sw, `scrollWidth ${m.sw} / clientWidth ${m.cw}`).toBeLessThanOrEqual(m.cw);
    expect(m.body[0]).toBeLessThanOrEqual(m.body[1]);
  }, 400000);
  it("1280 px : 4 colonnes, aucun débordement, cellules telles quelles", async () => {
    const m = await messen(1280, { [K]: AN });
    const aus = await messen(1280, {});
    expect(m.kopf.length).toBe(4);
    expect(m.sw).toBeLessThanOrEqual(m.cw);
    expect(m.pad, "à 1280 px le resserrement ne s'applique pas").toBe(aus.pad);
  }, 400000);
});

describe("n°17 · AUS — la prod, à l'identique", () => {
  for (const w of [390, 1280]) {
    it(`${w} px : 3 colonnes, classe « tbl », cellules de la prod`, async () => {
      const m = await messen(w, {});
      expect(m.kopf.length).toBe(3);
      expect(m.ist).toBe(0);
      expect(m.klasse).toBe("tbl");
      expect(m.sw).toBeLessThanOrEqual(m.cw);
    }, 400000);
  }
});
