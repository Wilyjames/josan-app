// ============================================================
//  ZWILLING · REJEU GLOBAL (M10, 04.12 ; lot G1, clé client zwilling:rejeu_global_1204) — MESURÉ DANS CHROMIUM.
//  Scène browser/netz-rejeu-global.jsx : le vrai onglet Abläufe, la vraie feuille, lot R « an », Leitung ; la clé G1 lue dans l'URL.
//  ① AUS (clé absente, « aus », « AN ») : le DOM de la carte « Einstellung testen » — repliée, puis après « Simulieren » d'une Frist,
//     d'un Träger, d'une chaîne d'étape, de paliers, d'une Stufe ; et au volume réel (Frist) — md5 = celui de la prod 3ae450df14
//     pris AVANT toute modification (fixtures/zwilling-rejeu-global-1204-aus.json, clé `dom` ; GLOBAL_FIXTURE_SCHREIBEN=1 l'écrit).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-rejeu-global.html";
const FIXTURE = path.join(WURZEL, "src/modules/tagesbericht/__tests__/fixtures/zwilling-rejeu-global-1204-aus.json");
const md5 = (s) => createHash("md5").update(s).digest("hex");
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const FRIST = { art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20, alt: 2, quelle: "lernen", beleg: { n: 6, median_wt: 9, tage: 28 } };
const KETTE = { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung", "vertretung", "leitung"], quelle: "lernen", beleg: { n: 9, tage: 30 } };
const PALIERS = { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung:2", "vertretung:3", "leitung:5"], quelle: "lernen" };
const STUFE = { art: "stufe", ablaufId: "krankmeldung", nr: null, wert: 3, quelle: "hand" };

async function seite({ breite = 390, dark = "0", global = undefined, gross = false } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  const q = new URLSearchParams({ dark });
  if (global !== undefined) q.set("global", global);
  if (gross) q.set("gross", "1");
  await page.goto(`${basis}${SEITE}?${q}`, { timeout: 120000 });
  await page.waitForSelector("[data-cockpit='regel-test']", { timeout: 90000 });
  await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length === 2);
  return page;
}
const karteHtml = (page) => page.evaluate(() => document.querySelector("[data-cockpit='regel-test']").outerHTML);
async function simulieren(page, art) {
  await page.waitForSelector("[data-regel-geste='simulieren']:not([disabled])", { timeout: 60000 });
  await page.click("[data-regel-geste='simulieren']");
  await page.waitForSelector(`[data-regel-ergebnis='${art}']`, { timeout: 180000 });
  await page.waitForTimeout(50);
}
const wahl = async (page, k, text) => { await page.click(`[data-regel-wahl='${k}']`); await page.getByRole("option", { name: text, exact: true }).click(); };

/** Le parcours du lot R : l'empreinte du DOM de la carte à chaque étape. */
async function parcours(global) {
  const page = await seite({ global });
  const dom = { zu: md5(await karteHtml(page)) };
  await page.evaluate((e) => window.__entwurf(e), FRIST);
  await simulieren(page, "frist");
  dom.frist = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  await wahl(page, "art", "Träger eines Schritts");
  await wahl(page, "wert", "Disposition");
  await simulieren(page, "traeger");
  dom.traeger = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  await page.evaluate((e) => window.__entwurf(e), KETTE);
  await page.waitForSelector("[data-regel-kette]");
  await simulieren(page, "eskalation");
  dom.kette = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  await page.evaluate((e) => window.__entwurf(e), PALIERS);
  await simulieren(page, "eskalation");
  dom.paliers = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  await page.evaluate((e) => window.__entwurf(e), STUFE);
  await simulieren(page, "stufe");
  dom.stufe = md5(await karteHtml(page));
  await page.click("[data-regel-geste='verwerfen']");
  dom.verworfen = md5(await karteHtml(page));
  const rufe = await page.evaluate(() => window.__rufe);
  await page.close();
  const gp = await seite({ global, gross: true });
  await gp.evaluate((e) => window.__entwurf(e), FRIST);
  await simulieren(gp, "frist");
  dom.gross_frist = md5(await karteHtml(gp));
  await gp.close();
  return { dom, rufe };
}

describe("ZWILLING · rejeu global — ① AUS : le DOM Chromium d'hier à l'octet", () => {
  it("clé absente, « aus », « AN » : chaque étape du parcours = l'empreinte de la prod 3ae450df14", async () => {
    if (process.env.GLOBAL_FIXTURE_SCHREIBEN === "1") {
      const { dom } = await parcours(undefined);
      const alt = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
      fs.writeFileSync(FIXTURE, `${JSON.stringify({ ...alt, dom }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8")).dom;
    expect(Object.keys(soll).length).toBe(8);
    for (const w of [undefined, "aus", "AN"]) {
      const { dom, rufe } = await parcours(w);
      expect(dom, String(w)).toEqual(soll);
      expect(rufe.filter((n) => /anwenden|zurueck|melden/.test(n)), String(w)).toEqual([]);   // Simulieren / Verwerfen : rien n'est écrit
    }
  }, 900000);
});
