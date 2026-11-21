// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-druck-kopf (OUI M3, M6 tf9i, F3) sur 3314e4cae4 — BANC ROUGE PUIS VERT.
//  Impression (PDF A4, mesuré par Projektierung) : à la largeur de la page A4 (≈ 794 px) la règle mobile
//  « (max-width:1020px) .mainbar en flex forcé » réaffichait la barre du haut (titre, compteurs, cloche de notification)
//  par-dessus la règle print ; les onglets de vue ([role=tablist]) s'imprimaient aussi.
//  Remède : styles.js l. 896 (bloc print), même liste rendue plus spécifique (.shell :is(…)), sans !important neuf.
//  ROUGE : en print à 794 px, la barre du haut ou la cloche est visible.
//  VERT : en print, à 794 et 1280 px, barre du haut, fil d'Ariane (☆, « Link kopieren »), bouton « J », cloche et onglets de vue absents.
//  TÉMOIN : à l'écran (1280, screen), barre et cloche restent visibles.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function kopf(view, breite, medium) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), view);
  await page.waitForSelector(".mainbar", { state: "attached", timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.setViewportSize({ width: breite, height: breite < 1000 ? 1123 : 800 });
  await page.emulateMedia({ media: medium });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const sel = { barre: ".mainbar", titre: "[data-anker='schale-schirm-titel']", cloche: "[data-anker='schale-glocke']", faden: ".nav-faden", stern: "[data-anker='nav.favorit']", link: "[data-anker='nav.link-kopieren']", j: "[data-anker='josan-knopf']", onglets: "[role=tablist]" };
    const sichtbar = (e) => { for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === "none" || s.visibility === "hidden") return false; } const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const o = {}; for (const [k, s] of Object.entries(sel)) o[k] = [...document.querySelectorAll(s)].filter(sichtbar).length; return o; });
  await ctx.close();
  return m;
}

describe("css-d-druck-kopf · à l'impression, l'en-tête de l'app ne part pas sur le papier", () => {
  for (const view of ["lohnauto", "postfach", "quartal"]) {
    for (const breite of [794, 1280]) {
      it(`print, ${breite} px, « ${view} » : barre, fil d'Ariane, J, cloche, onglets absents`, async () => {
        const m = await kopf(view, breite, "print");
        expect(Object.entries(m).filter(([, n]) => n > 0).map(([k, n]) => `${k} ×${n}`), "visibles à l'impression").toEqual([]);
        expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
      }, 240000);
    }
  }
  it("témoin écran 1280 : barre du haut et cloche restent visibles", async () => {
    const m = await kopf("lohnauto", 1280, "screen");
    expect(m.barre).toBeGreaterThan(0);
    expect(m.cloche).toBeGreaterThan(0);
  }, 240000);
});
