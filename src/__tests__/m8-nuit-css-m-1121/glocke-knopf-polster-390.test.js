// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-glocke-knopf (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=ma&welt=palette&mid=ma-13, 390 × 844 tactile,
//  réseau bloqué hors 127.0.0.1), profil Mitarbeiter, la cloche ouverte :
//  les boutons d'action d'une notification (.nc-akt : « Öffnen », « Bestätigen », « ⏰ Erinnerung »…)
//  n'ont AUCUN retrait intérieur — le texte colle au bord du bouton plein (« Öffnen » = 49 px de large).
//  Cause : la remise à zéro de la coque MA (.maapp :where([class*="mx-"] button){padding:0}, même poids,
//  posée plus tard) efface le padding:6px 11px de .nc-akt (styles.js). Chez la Disposition le retrait est là.
//
//  ROUGE : padding gauche/droite = 0 px.   VERT : ≥ 8 px de chaque côté ; la rangée ne déborde pas.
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

async function glocke() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.locator("[data-anker=schale-glocke-knopf]").first().click();
  await page.waitForSelector(".nc-akt", { timeout: 60000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => ({ hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    knoepfe: [...document.querySelectorAll(".nc-akt")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect();
      return { text: e.textContent.trim().slice(0, 18), links: parseFloat(s.paddingLeft), rechts: parseFloat(s.paddingRight), h: Math.round(r.height), drin: r.right <= p.right + 1 && r.left >= p.left - 1 }; }) }));
  await ctx.close();
  return m;
}

describe("css-m-glocke-knopf · les boutons d'action de la cloche gardent leur retrait dans l'app du Mitarbeiter (390 px)", () => {
  it("chaque .nc-akt : ≥ 8 px de retrait à gauche et à droite, ≥ 44 px de haut, dans sa rangée", async () => {
    const m = await glocke();
    expect(m.knoepfe.length).toBeGreaterThan(2);
    for (const k of m.knoepfe) {
      expect(k.links, `« ${k.text} » : retrait gauche`).toBeGreaterThanOrEqual(8);
      expect(k.rechts, `« ${k.text} » : retrait droit`).toBeGreaterThanOrEqual(8);
      expect(k.h, `« ${k.text} » : hauteur`).toBeGreaterThanOrEqual(44);
      expect(k.drin, `« ${k.text} » : dans la rangée`).toBe(true);
    }
    expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
