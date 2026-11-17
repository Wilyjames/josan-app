// ============================================================
//  HOTFIX 17.11.2026 (ordre du propriétaire : « l'écran est devenu grossier ») — Disposition ›
//  Baustellen-Postfach, au bureau. BANC NAVIGATEUR : Vite + Chromium, monde local ?dev=dispo
//  (aucune requête hors 127.0.0.1), l'écran RÉEL (Administrator › Disposition › Baustellen-Postfach).
//  Cause (feuille de base, src/styles.js non touché) :
//   ① ≥ 900 px, `.lnp` garde l'`align-items:start` de la grille « aperçu à côté » quand la règle du
//     02.10 la repasse en flex : la rangée de filtres prend la largeur de son contenu (4 colonnes,
//     3 lignes, un grand vide à droite) ;
//   ② la règle des longues listes (`.sec-b:has(>.drow)`) met toute la section « Leistungsnachweise
//     & Rechnung » dans une boîte de 560 px qui défile.
//  Mesuré à 1600, 1440 et 390 px :
//   (a) la rangée de filtres prend toute la largeur du Postfach (≥ 5 colonnes au bureau, 1 au téléphone) ;
//   (b) la section n'est plus une boîte : pas de hauteur maximale, pas de défilement interne ;
//   (c) la barre d'onglets garde sa taille (le contenu) ; aucune barre de défilement horizontale ;
//  TÉMOIN : la même page, la feuille du correctif désactivée → 4 colonnes et 560 px (la prod d'aujourd'hui).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];
const M = {};

const MESSEN = `(() => {
  const f = document.querySelector(".lnp-filter"); const l = document.querySelector(".lnp.lnp-klein");
  const sb = document.querySelector(".ln-mgmt .sec-b:has(.lnp)"); const tabs = document.querySelector(".lnp-sichten");
  return { f: f && f.getBoundingClientRect().width, l: l && l.getBoundingClientRect().width,
    spalten: f && getComputedStyle(f).gridTemplateColumns.split(" ").length,
    max: sb && getComputedStyle(sb).maxHeight, innen: sb && sb.scrollHeight > sb.clientHeight + 1,
    tabs: tabs && tabs.getBoundingClientRect().width, quer: document.documentElement.scrollWidth > innerWidth };
})()`;
const KORREKTUR_AUS = `(() => { let n = 0; for (const s of document.styleSheets) { const o = s.ownerNode; const id = o && (o.getAttribute("data-vite-dev-id") || o.href || ""); if (/postfachBreite\\.css/.test(id || "")) { s.disabled = true; n++; } } return n; })()`;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/postfach?dev=dispo");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 180000 });
  await page.getByText("Disposition", { exact: true }).first().click({ timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.evaluate(`(() => { const x = [...document.querySelectorAll("button,a,[role=button],[role=tab]")].filter((e) => e.offsetParent).find((e) => /Baustellen-Postfach/.test(e.textContent || "")); if (x) x.click(); })()`);
  await page.waitForSelector(".lnp-filter", { timeout: 120000 });
  await page.waitForTimeout(1500);
  for (const [w, h] of [[1600, 1000], [1440, 900], [390, 844]]) {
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

describe("Baustellen-Postfach : toute la largeur, pas de boîte de 560 px", () => {
  it("(a) la rangée de filtres prend toute la largeur du Postfach : ≥ 5 colonnes au bureau, 1 au téléphone", () => {
    for (const w of [1600, 1440]) {
      expect(M[w].f / M[w].l, w + " : " + JSON.stringify(M[w])).toBeGreaterThan(0.95);
      expect(M[w].spalten, w).toBeGreaterThanOrEqual(5);
    }
    expect(M[390].spalten).toBe(1);
  });
  it("(b) la section « Leistungsnachweise & Rechnung » n'est plus une boîte qui défile", () => {
    for (const w of [1600, 1440, 390]) { expect(M[w].max, w).toBe("none"); expect(M[w].innen, w).toBe(false); }
  });
  it("(c) la barre d'onglets garde sa taille ; aucune barre horizontale", () => {
    for (const w of [1600, 1440]) expect(M[w].tabs / M[w].l, w).toBeLessThan(0.6);
    for (const w of [1600, 1440, 390]) expect(M[w].quer, w).toBe(false);
  });
  it("TÉMOIN : sans la feuille du correctif, la prod d'aujourd'hui (4 colonnes, 560 px qui défilent)", () => {
    expect(M.aus, "la feuille du correctif est chargée").toBe(1);
    expect(M.zeuge.spalten).toBe(4);
    expect(M.zeuge.f / M.zeuge.l).toBeLessThan(0.7);
    expect(M.zeuge.max).toBe("560px");
  });
  it("source : le correctif est borné à l'écran, une seule importation, aucune ligne ajoutée à BaustellenPostfach.jsx", () => {
    const css = fs.readFileSync(path.join(WURZEL, "src/modules/dateien/postfachBreite.css"), "utf8");
    for (const sel of css.replace(/\/\*[\s\S]*?\*\//g, "").match(/[^{}]+(?=\{)/g).map((s) => s.trim()).filter((s) => !s.startsWith("@"))) expect(sel, sel).toMatch(/^\.ln-mgmt\.rf-dispo-postfach /);
    const bp = fs.readFileSync(path.join(WURZEL, "src/modules/dateien/components/BaustellenPostfach.jsx"), "utf8");
    expect(bp.split("\n")[12]).toContain('import "../postfachBreite.css";');
    expect((bp.match(/postfachBreite\.css/g) || []).length).toBe(1);
  });
});
