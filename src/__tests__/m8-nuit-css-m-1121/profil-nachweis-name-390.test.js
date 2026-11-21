// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-nachweis (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=ma&welt=palette&mid=ma-13, 390 × 844 tactile,
//  réseau bloqué hors 127.0.0.1), Mitarbeiter → menu du profil → Profil → « Meine Nachweise » :
//  le NOM d'un Nachweis est écrasé dans une colonne d'environ 40 px et se casse syllabe par syllabe
//  (« Füh / rer- / sch / ein / Kla / sse / B », « Arbeits- / medizi- / nische / Untersu- / chung / G25 »),
//  parce que la rangée .mx-mat ne se replie pas : deux pastilles (« gültig », « noch nicht geprüft »)
//  et le bouton × gardent leur largeur, le texte prend le reste.
//
//  ROUGE : le nom fait moins de 150 px de large.
//  VERT  : sous @media(max-width:560px) le nom prend sa ligne (≥ 250 px), pastilles et × en dessous ;
//          aucun défilement horizontal ; le bouton × reste ≥ 44 px de haut.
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

async function nachweise() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.locator("[data-anker=ma-kopf-menu]").first().click();
  await page.locator(".mx-sheet.on button", { hasText: "Profil" }).first().click({ timeout: 60000 });
  await page.waitForSelector("#pf-nachw .mx-mat", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => ({ hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    zeilen: [...document.querySelectorAll("#pf-nachw .mx-mat")].map((z) => { const b = z.querySelector(".mx-tx b"), x = z.querySelector("button[aria-label]"), r = z.getBoundingClientRect();
      return { name: b.textContent.trim().slice(0, 40), breite: Math.round(b.getBoundingClientRect().width), hoehe: Math.round(b.getBoundingClientRect().height), zeile: parseFloat(getComputedStyle(b).lineHeight) || 0,
        xH: x ? Math.round(x.getBoundingClientRect().height) : null, drin: [...z.children].every((k) => k.getBoundingClientRect().right <= r.right + 1) }; }) }));
  await ctx.close();
  return m;
}

describe("css-m-nachweis · « Meine Nachweise » : le nom d'un Nachweis se lit au téléphone (390 px)", () => {
  it("chaque nom a sa largeur (≥ 250 px), rien ne sort de la rangée, le × reste une cible de 44 px", async () => {
    const m = await nachweise();
    expect(m.zeilen.length).toBeGreaterThan(2);
    for (const z of m.zeilen) {
      expect(z.breite, `« ${z.name} » : largeur du nom`).toBeGreaterThanOrEqual(250);
      expect(z.drin, `« ${z.name} » : pastilles et bouton dans la rangée`).toBe(true);
      if (z.xH != null) expect(z.xH, `« ${z.name} » : hauteur du ×`).toBeGreaterThanOrEqual(44);
    }
    expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
