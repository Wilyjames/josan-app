// (repris de a/parcours-030-1111, vert depuis rev-components 24) — était ROUGE VOULU : au téléphone, un DOUBLE TAP sur un résultat de la loupe ouvre l'écran voulu puis, aussitôt,
// « Lage » — à verdir par la correction dans src/components/GlobalSearch.jsx (l. 73, `waehle` : la loupe se ferme
// dans le même tap, et le second tap tombe sur le bouton « Lage » qui était dessous ; garder le voile ~350 ms et
// ne choisir qu'une fois).
// ============================================================
//  PARCOURS 030 (11.11.2026) · Einsatzleitung · recherche et navigation, TÉLÉPHONE 390×844.
//  Mesuré d'abord dans le monde de banc PGlite (compte p-rolle-einsatzleiter, build de prod) : loupe « Stammdaten »,
//  double tap sur « 🧭 Stammdaten · Bildschirm » → pushState « /stamm » PUIS « /lage » ; au point du doigt, après
//  le premier tap, `elementFromPoint` rend le BOUTON « Lage ». Au bureau (1366×768), le même double clic reste sur
//  /stamm (rien dessous). Ici : l'app RÉELLE (vite, harnais `?dev=dispo` puis « Einsatzleitung »), Chromium,
//  AUCUN réseau hors 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import process from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--no-sandbox", "--disable-dev-shm-usage"] });
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
async function lupeMitTreffer({ breite, hoehe }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, hasTouch: breite < 720 });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url());
    if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  const page = await ctx.newPage();
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector('[data-anker="schale-suche-oeffnen"]', { timeout: 90000 });
  await warte(1500);
  await page.locator('[data-anker="schale-suche-oeffnen"]').locator("visible=true").first().click();
  await page.locator("input.suche-feld").fill("Stammdaten");
  await page.waitForSelector(".suche-treffer button", { timeout: 30000 });
  await page.evaluate(() => { window.__wege = []; const p = history.pushState;
    history.pushState = function (...a) { window.__wege.push(new URL(String(a[2]), location.href).pathname); return p.apply(this, a); }; });
  return { ctx, page };
}

describe("PARCOURS 030 · loupe au téléphone : un double tap ne traverse pas", () => {
  it("téléphone 390×844 : double tap sur « Stammdaten » → on reste sur Stammdaten", async () => {
    const { ctx, page } = await lupeMitTreffer({ breite: 390, hoehe: 844 });
    await page.locator(".suche-treffer button").first().dblclick();
    await warte(1500);
    // Obtenu avant correction : ["/stamm", "/lage"] (monde de banc) ou ["/stamm", "/unterkunft"] (monde démo).
    expect(await page.evaluate(() => window.__wege), "un seul écran ouvert").toEqual(["/stamm"]);
    expect(new URL(page.url()).pathname).toBe("/stamm");
    await ctx.close();
  }, 240000);

  it("témoin : un tap simple ouvre Stammdaten", async () => {
    const { ctx, page } = await lupeMitTreffer({ breite: 390, hoehe: 844 });
    await page.locator(".suche-treffer button").first().click();
    await warte(1200);
    expect(new URL(page.url()).pathname).toBe("/stamm");
    await ctx.close();
  }, 240000);
});
