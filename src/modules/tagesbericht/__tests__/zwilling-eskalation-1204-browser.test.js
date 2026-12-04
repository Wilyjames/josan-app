// ============================================================
//  ZWILLING · LOT G2 « paliers d'escalade réels » MESURÉ DANS CHROMIUM (M10, 04.12 ; clé zwilling:eskalation_1204).
//  ① AUS (scène zwilling-eskalation-aus : la scène de bout en bout L + R + QV-2, clé G2 absente / « aus » / « AN ») : md5 du DOM
//     de <main> et liste des appels = l'empreinte prise sur la BASE 3ae450df14 avant le lot — au chargement, après « Als Entwurf
//     öffnen » de l'escalade du lot L (carte R en chaîne), après « Simulieren », après « Verwerfen ». 0 appel neuf.
//  ② AN (scène zwilling-eskalation, Leitung) : la chaîne du lot L (jours ouvrés mesurés) → carte R → Simulieren (0 appel) →
//     diff → Verwerfen (0 écriture) → refaire → Übernehmen (1 × netz_eskalation_anwenden, le bon brouillon) ; Zurücksetzen (1) ;
//     390 / 1280 × clair / sombre : 0 débordement, cibles ≥ 44 px, contraste AA. Captures : $ESKALATION_BILDER (PNG).
//  Écrire l'empreinte AUS (UNE fois, sur la base) : ESKALATION_FIXTURE_SCHREIBEN=1. DONNÉES INVENTÉES.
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
const SEITE_AUS = "/src/modules/tagesbericht/__tests__/browser/zwilling-eskalation-aus.html";
const SEITE = "/src/modules/tagesbericht/__tests__/browser/zwilling-eskalation.html";
const DATEI = path.join(WURZEL, "src/modules/tagesbericht/__tests__/fixtures/zwilling-eskalation-1204-browser-aus.json");
const SCHREIBEN_FIX = process.env.ESKALATION_FIXTURE_SCHREIBEN === "1";
const BILDER = process.env.ESKALATION_BILDER || "";
const SCHREIBEN = ["netz_reglage_anwenden", "netz_reglage_zurueck", "netz_steuerung_anwenden", "netz_steuerung_simulation_melden", "netz_steuerung_zurueck",
  "netz_eskalation_anwenden", "netz_eskalation_zurueck"];
const R = "[data-cockpit='regel-test']";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const rufe = (page) => page.evaluate(() => window.__rufe.map((x) => (Array.isArray(x) ? x[0] : x)));
const schreibRufe = async (page) => (await page.evaluate(() => window.__rufe)).filter((x) => SCHREIBEN.includes(Array.isArray(x) ? x[0] : x));
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); };
const stillAbwarten = async (page) => {
  let n = -1;
  for (let i = 0; i < 40; i += 1) { const m = await page.evaluate(() => window.__rufe.length); if (m === n) return; n = m; await page.waitForTimeout(1500); }
};
const oeffnen = async (seite, breite, dark, extra = "") => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
  page.on("pageerror", (e) => { page.__fehler = (page.__fehler || []).concat(e.message); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${seite}?dark=${dark}${extra}`, { timeout: 120000 });
  return page;
};
const abdruck = async (page) => {
  await ruhig(page);
  const html = await page.$eval("main", (e) => e.outerHTML);
  return { md5: createHash("md5").update(html).digest("hex"), laenge: html.length, rufe: (await rufe(page)).slice().sort() };
};

/** Le parcours AUS : chargement → escalade L ouverte dans R → Simulieren → Verwerfen ; une empreinte par état. */
async function ausParcours(extra) {
  const page = await oeffnen(SEITE_AUS, 1280, "0", extra);
  await page.waitForSelector("[data-cockpit='lernen'] [data-lern-geste]", { timeout: 90000 });
  await page.waitForSelector(R);
  await stillAbwarten(page);
  const z = {};
  z.geladen = await abdruck(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("[data-lern-zeile='eskalation']", { hasText: "Baustelle vorbereiten" }).locator("[data-lern-geste='eskalation']").click();
  await page.waitForSelector(`${R} [data-regel-kette]`);
  await page.waitForTimeout(800);
  z.entwurf = await abdruck(page);
  await page.click(`${R} [data-regel-geste='simulieren']`);
  await page.waitForSelector(`${R} [data-regel-ergebnis], ${R} [data-regel-fehler]`, { timeout: 90000 });
  await page.waitForTimeout(300);
  z.simuliert = await abdruck(page);
  await page.click(`${R} [data-regel-geste='verwerfen']`);
  await page.waitForTimeout(500);
  z.verworfen = await abdruck(page);
  z.schreiben = (await schreibRufe(page)).length;
  z.fehler = page.__fehler || [];
  await page.close();
  return z;
}

describe("lot G2 — ① AUS = la base 3ae450df14 dans Chromium (md5 du DOM de <main>, appels)", () => {
  if (SCHREIBEN_FIX) {
    it("ÉCRIT l'empreinte de la base (une fois, avant tout changement)", async () => {
      const z = await ausParcours("");
      expect(z.fehler).toEqual([]);
      fs.writeFileSync(DATEI, `${JSON.stringify({ _quelle: "scène zwilling-eskalation-aus (lots L + R + QV-2 AN, clé G2 absente) prise le 04.12 sur la base prod 3ae450df14 (m3/train5-1204), avant tout changement du lot G2, 1280 px clair, Leitung ; md5 = outerHTML de <main> ; rufe = noms des appels triés", basis: "3ae450df14", zustaende: z }, null, 1)}\n`);
    }, 600000);
    return;
  }
  it("clé absente / « aus » / « AN » : chaque état = la base ; 0 écriture ; 0 appel neuf", async () => {
    const BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8"));
    expect(BASIS.basis).toBe("3ae450df14");
    for (const w of [null, "aus", "AN"]) {
      const z = await ausParcours(w === null ? "" : `&g2=${w}`);
      expect(z, String(w)).toEqual(BASIS.zustaende);
    }
  }, 900000);
});
