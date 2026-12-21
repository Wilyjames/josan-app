// ============================================================
//  HOTFIX 17.11.2026 (ordre du coordinateur : même défaut que le Baustellen-Postfach, ailleurs) —
//  LN-Management › Eingang & Prüfung › Postfach. BANC NAVIGATEUR : Vite + Chromium, monde local
//  ?dev=dispo (aucune requête hors 127.0.0.1), l'écran RÉEL (Administrator › Leistungsnachweise).
//  Cause (feuille de base, src/styles.js non touché) : ≥ 900 px, `.lnp` garde l'`align-items:start`
//  de la grille « aperçu à côté » quand la règle du 02.10 la repasse en flex : la rangée de filtres
//  prend la largeur de son contenu (500 px, 2 colonnes, dans 1214 px à 1600).
//  Mesuré à 1440, 1600, 1920 et 390 px :
//   (a) la rangée de filtres prend toute la largeur du Postfach (≥ 5 colonnes à 1440 et plus ; 1 au téléphone) ;
//   (b) la barre d'onglets garde sa taille ; aucune barre de défilement horizontale ;
//  TÉMOIN : la même page, la feuille du correctif désactivée → 500 px, 2 colonnes (la prod d'aujourd'hui).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];
const M = {};

const MESSEN = `(() => {
  const l = document.querySelector(".ln-mgmt.rf-ln .lnp"); const f = l && l.querySelector(".lnp-filter"); const tabs = l && l.querySelector(".lnp-sichten");
  return { f: f && f.getBoundingClientRect().width, l: l && l.getBoundingClientRect().width,
    spalten: f && getComputedStyle(f).gridTemplateColumns.split(" ").length, vorschau: !!(l && l.querySelector(":scope > .lnp-vorschau")),
    tabs: tabs && tabs.getBoundingClientRect().width, quer: document.documentElement.scrollWidth > innerWidth };
})()`;
const KORREKTUR_AUS = `(() => { let n = 0; for (const s of document.styleSheets) { const o = s.ownerNode; const id = o && (o.getAttribute("data-vite-dev-id") || o.href || ""); if (/lnPostfachBreite\\.css/.test(id || "")) { s.disabled = true; n++; } } return n; })()`;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  const basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 180000 });
  for (const t of ["Leistungsnachweise", "Eingang & Prüfung", "Postfach"]) {
    await page.getByText(t, { exact: true }).filter({ visible: true }).first().click({ timeout: 60000 });
    await page.waitForTimeout(2500);
  }
  await page.waitForSelector(".ln-mgmt.rf-ln .lnp .lnp-filter", { timeout: 120000 });
  for (const [w, h] of [[1440, 900], [1600, 1000], [1920, 1080], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(1200);
    M[w] = await page.evaluate(MESSEN);
  }
  await page.setViewportSize({ width: 1600, height: 1000 }); await page.waitForTimeout(800);
  M.aus = await page.evaluate(KORREKTUR_AUS); await page.waitForTimeout(800);
  M.zeuge = await page.evaluate(MESSEN);
  await ctx.close();
}, 600000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

describe("LN-Management › Postfach : la rangée de filtres prend toute la largeur", () => {
  it("(a) ≥ 5 colonnes et toute la largeur au bureau ; 1 colonne au téléphone", () => {
    for (const w of [1440, 1600, 1920]) {
      expect(M[w].vorschau, w).toBe(false);
      expect(M[w].f / M[w].l, w + " : " + JSON.stringify(M[w])).toBeGreaterThan(0.95);
      expect(M[w].spalten, w).toBeGreaterThanOrEqual(5);
    }
    expect(M[390].spalten).toBe(1);
  });
  it("(b) la barre d'onglets garde sa taille ; aucune barre horizontale", () => {
    for (const w of [1440, 1600, 1920]) expect(M[w].tabs / M[w].l, w).toBeLessThan(0.6);
    for (const w of [1440, 1600, 1920, 390]) expect(M[w].quer, w).toBe(false);
  });
  it("TÉMOIN : sans la feuille du correctif, la prod d'aujourd'hui (2 colonnes, moins de la moitié de la largeur)", () => {
    expect(M.aus, "la feuille du correctif est chargée").toBe(1);
    expect(M.zeuge.spalten).toBeLessThanOrEqual(2);
    expect(M.zeuge.f / M.zeuge.l).toBeLessThan(0.5);
  });
  it("source : le correctif est borné à .ln-mgmt.rf-ln, une seule importation, aucune ligne ajoutée à LnPostfach.jsx", () => {
    const css = fs.readFileSync(path.join(WURZEL, "src/modules/ln/lnPostfachBreite.css"), "utf8");
    for (const sel of css.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+(?=\{)/g).map((s) => s.trim()).filter((s) => !s.startsWith("@"))) expect(sel, sel).toMatch(/^\.ln-mgmt\.rf-ln /);
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/ln/components/LnPostfach.jsx"), "utf8");
    expect(src.split("\n")[69]).toContain('import "../lnPostfachBreite.css";');
    expect((src.match(/lnPostfachBreite\.css/g) || []).length).toBe(1);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
