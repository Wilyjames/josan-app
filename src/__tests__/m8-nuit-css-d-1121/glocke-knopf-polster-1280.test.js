// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-glocke-knopf (posé sur css-m-glocke-knopf, 9228c91d55) — BANC ROUGE PUIS VERT.
//
//  Le même défaut que css-m-glocke-knopf, AU-DESSUS de 560 px : monde ?dev=ma&welt=palette&mid=ma-13,
//  fenêtre 1280 × 800 (souris), profil Mitarbeiter, la cloche ouverte. Les boutons d'action d'une notification
//  (.nc-akt : « Öffnen », « Bestätigen », « ⏰ Erinnerung »…) n'ont AUCUN retrait intérieur : la remise à zéro
//  de la coque MA (.maapp :where([class*="mx-"] button){padding:0}) efface le padding:6px 11px de styles.js l. 2542.
//  Le correctif mobile vit sous @media(max-width:560px).
//
//  ROUGE : padding gauche/droite = 0 px à 1280 px.   VERT : ≥ 8 px de chaque côté ; la rangée ne déborde pas.
//  TÉMOIN : la cloche de la Disposition (?dev=dispo, Administrator) garde son retrait de 11 px, avant comme après.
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

async function glocke(ma = true) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  if (ma) {
    await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
    await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  } else {
    await page.goto(basis + "/?dev=dispo");
    await page.getByRole("button").filter({ hasText: /^Administrator/ }).first().click({ timeout: 120000 });
    await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 120000, state: "attached" });
  }
  await page.waitForTimeout(1200);
  await page.locator("[data-anker=schale-glocke-knopf]").first().click();
  await page.waitForSelector(".nc-akt", { timeout: 60000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => ({ hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    knoepfe: [...document.querySelectorAll(".nc-akt")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect();
      return { text: e.textContent.trim().slice(0, 18), links: parseFloat(s.paddingLeft), rechts: parseFloat(s.paddingRight), h: Math.round(r.height), drin: r.right <= p.right + 1 && r.left >= p.left - 1 }; }) }));
  await ctx.close();
  return m;
}

describe("css-d-glocke-knopf · les boutons d'action de la cloche ont leur retrait à 1280 px", () => {
  it("Mitarbeiter : chaque .nc-akt a ≥ 8 px de retrait à gauche et à droite, dans sa rangée", async () => {
    const m = await glocke(true);
    expect(m.knoepfe.length).toBeGreaterThan(2);
    for (const k of m.knoepfe) {
      expect(k.links, `« ${k.text} » : retrait gauche`).toBeGreaterThanOrEqual(8);
      expect(k.rechts, `« ${k.text} » : retrait droit`).toBeGreaterThanOrEqual(8);
      expect(k.drin, `« ${k.text} » : dans la rangée`).toBe(true);
    }
    expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
  }, 240000);
  it("témoin · Disposition : chaque .nc-akt garde 11 px de retrait (inchangé)", async () => {
    const m = await glocke(false);
    expect(m.knoepfe.length).toBeGreaterThan(0);
    for (const k of m.knoepfe) { expect(k.links, `« ${k.text} »`).toBe(11); expect(k.rechts, `« ${k.text} »`).toBe(11); }
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
