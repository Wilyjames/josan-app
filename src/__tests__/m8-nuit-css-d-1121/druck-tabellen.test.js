// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-druck-tabellen (OUI M3, M6 tf9i, F3) sur 3314e4cae4 — BANC ROUGE PUIS VERT.
//  Impression (PDF A4, mesuré par Projektierung) : les tableaux larges étaient coupés à droite (boîtes de défilement
//  .tbl-wrap / .matrix-scroll / .sec-b gardées en défilement), la colonne Σ H restait collée, et lohnauto (Mitarbeiter-Verlauf,
//  Abzüge) comme quartal sortaient en A4 portrait. Remède : styles.js l. 899–900 (bloc print) remplacées sur place.
//  Paysage TRANCHÉ sur le conteneur racine (.app-bg:has(lohnauto|quartal)) : un seul type de page, pas de page blanche.
//  ROUGE : en print, page ≠ « quer », boîtes en défilement, Σ H collée.   VERT : page « quer », tout visible, Σ H statique.
//  TÉMOIN : la vue Plan ne prend pas la page « quer ».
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

async function druck(view) {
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
  if (view !== "plan") await page.waitForSelector(`[data-anker='${view}']`, { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.emulateMedia({ media: "print" });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const sichtbar = (e) => e.getBoundingClientRect().width > 0;
    return {
      seite: getComputedStyle(document.querySelector(".app-bg")).page,
      boites: [...document.querySelectorAll(".tbl-wrap,.matrix-scroll,.table-scroll")].filter(sichtbar).map((e) => `${e.className.split(" ")[0]}:${getComputedStyle(e).overflowX}`),
      secB: [...document.querySelectorAll(".shell .sec-b")].filter(sichtbar).map((e) => getComputedStyle(e).overflowX).filter((o) => o !== "visible").length,
      sigma: [...document.querySelectorAll(".matrix .sumcol")].filter(sichtbar).map((e) => getComputedStyle(e).position),
    };
  });
  await ctx.close();
  return m;
}

describe("css-d-druck-tabellen · à l'impression, les tableaux larges sortent entiers, lohnauto et quartal en A4 paysage", () => {
  for (const view of ["lohnauto", "quartal"]) {
    it(`print « ${view} » : page « quer », aucune boîte en défilement, Σ H non collée`, async () => {
      const m = await druck(view);
      expect(m.seite, "page nommée A4 paysage").toBe("quer");
      expect(m.boites.length, "prémisse : la vue porte un tableau large").toBeGreaterThan(0);
      expect(m.boites.filter((b) => !b.endsWith(":visible")), "boîtes encore en défilement").toEqual([]);
      expect(m.secB, ".sec-b en défilement").toBe(0);
      expect(m.sigma.filter((p) => p !== "static"), "Σ H collée").toEqual([]);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
  it("témoin print « plan » : la page « quer » ne s'applique pas", async () => {
    const m = await druck("plan");
    expect(m.seite).not.toBe("quer");
  }, 240000);
});
