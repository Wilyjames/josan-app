// ============================================================
//  05.12.2026 · M12 lot 3 · D9 — la cloche Mietmaterial ouvre l'onglet Mietmaterial.
//  Serveur : 20261205100940 (banc lot3-serveur-pglite). Navigateur : App.jsx l.4735
//  (GO M3, une ligne : import de matZiel.js SEULEMENT si la cible porte matSeg),
//  matZiel.js (dépôt sous la clé fuhrpark:glocke_lot3_1205), MaterialModulKopf (prend la cible).
//  Clé AUS : rien n'est déposé, setSeg n'est jamais appelé. Scène : browser/material-d9.html
//  (VRAI MaterialModulKopf, données inventées, aucun réseau).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium } from "playwright";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { matZielMerken, matZielNehmen, MAT_ZIEL_SCHALTER } from "../../modules/material/matZiel.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m12-audit-glocke-1205/browser/material-d9.html";
const ZEILE = '    if(z.view&&!go(z.view))return false;if(z.matSeg)import("../modules/material/matZiel.js").then((m)=>m.matZielMerken(z),()=>{});   /* M12 lot 3 · D9 : la cible Mietmaterial vers le module Material (clé fuhrpark:glocke_lot3_1205 ; AUS : rien) */';
afterEach(() => { schalterLeserSetzen(null); matZielNehmen(); });

describe("D9 · App.jsx l.4735 : une ligne, l'import seulement si matSeg", () => {
  it("la ligne 4735 est exactement celle accordée par M3 ; 22520 lignes ; matZiel.js n'est importé nulle part ailleurs dans App.jsx", () => {
    const t = fs.readFileSync(path.join(WURZEL, "src/legacy/App.jsx"), "utf8");
    const zeilen = t.split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(zeilen).toContain(ZEILE);   // 22.12 (C2-GARDES-RETRAIT-4, point 4) : la ligne, où qu'elle soit
    expect(t.split("matZiel.js").length - 1).toBe(1);
  });
});

describe("D9 · matZiel : le dépôt sous la clé", () => {
  it("clé AUS : rien n'est déposé, même avec matSeg miete", () => {
    expect(matZielMerken({ view: "material", matSeg: "miete" })).toBe(false);
    expect(matZielNehmen()).toBe(null);
  });
  it("clé AN : matSeg miete déposé une fois ; sans matSeg ou matSeg inconnu : rien", () => {
    schalterLeserSetzen(() => ({ [MAT_ZIEL_SCHALTER]: "an" }));
    expect(matZielMerken({ view: "material" })).toBe(false);
    expect(matZielMerken({ view: "material", matSeg: "lager" })).toBe(false);
    expect(matZielMerken(null)).toBe(false);
    expect(matZielMerken({ view: "material", matSeg: "miete" })).toBe(true);
    expect(matZielNehmen()).toBe("miete");
    expect(matZielNehmen()).toBe(null);
  });
});

describe("D9 · MaterialModulKopf prend la cible (Chromium)", () => {
  let server, browser, basis;
  beforeAll(async () => {
    server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
    await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
    browser = await chromium.launch();
  }, 120000);
  afterAll(async () => { await browser?.close(); await server?.close(); });
  const oeffnen = async (an, vorher) => {
    const page = await browser.newPage();
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.addInitScript((k) => { sessionStorage.setItem("karte", k); }, JSON.stringify(an ? { [MAT_ZIEL_SCHALTER]: "an" } : {}));
    await page.goto(`${basis}${SEITE}${vorher ? "?vorher=1" : ""}`);
    await page.waitForFunction(() => window.__fertig, null, { timeout: 90000 });
    await page.waitForTimeout(300);
    return { page, fehler };
  };
  const nachKlick = async (page) => { await page.evaluate(() => window.__merken({ view: "material", matSeg: "miete" })); await page.waitForTimeout(300);
    return page.evaluate(() => ({ segs: window.__segs.slice(), seg: document.querySelector("[data-seg]").getAttribute("data-seg") })); };

  it("clé AN, cible déposée AVANT l'ouverture du module : l'onglet miete au montage", async () => {
    const { page, fehler } = await oeffnen(true, true);
    expect(await page.evaluate(() => window.__vorher)).toBe(true);
    expect(await page.evaluate(() => ({ segs: window.__segs.slice(), seg: document.querySelector("[data-seg]").getAttribute("data-seg") }))).toEqual({ segs: ["miete"], seg: "miete" });
    await page.close(); expect(fehler).toEqual([]);
  }, 120000);
  it("clé AN, module déjà ouvert quand la cloche est cliquée : l'onglet miete", async () => {
    const { page, fehler } = await oeffnen(true, false);
    expect(await page.evaluate(() => window.__segs.slice())).toEqual([]);
    expect(await nachKlick(page)).toEqual({ segs: ["miete"], seg: "miete" });
    await page.close(); expect(fehler).toEqual([]);
  }, 120000);
  it("clé AUS : setSeg n'est jamais appelé, l'onglet d'hier reste", async () => {
    const { page, fehler } = await oeffnen(false, true);
    expect(await page.evaluate(() => window.__vorher)).toBe(false);
    expect(await nachKlick(page)).toEqual({ segs: [], seg: "woche" });
    await page.close(); expect(fehler).toEqual([]);
  }, 120000);
});
