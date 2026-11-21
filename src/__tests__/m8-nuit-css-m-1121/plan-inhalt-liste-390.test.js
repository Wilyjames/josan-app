// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-plan-inhalt (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=dispo&welt=komm, Administrator, 390 × 844 tactile,
//  réseau bloqué hors 127.0.0.1), Wochenplan → « Baustellen ▾ » (sommaire, une entrée par Baustelle) :
//  la liste (.wm-inhalt-liste, min-width 260 px) est ancrée à DROITE du bouton (right:0). Au téléphone le
//  bouton est à gauche (12..115 px) : la liste s'ouvre de −145 à 115 px, plus de la moitié hors de l'écran,
//  et on ne défile pas vers la gauche. Les noms des Baustellen sont illisibles.
//
//  ROUGE : bord gauche de la liste < 0.
//  VERT  : dans le @media (max-width:620px) existant, la liste s'ancre à gauche : toute la liste dans l'écran.
//  TÉMOIN 1280 px : l'ancrage du grand écran ne bouge pas (bord droit de la liste = bord droit du bouton).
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

async function inhalt(breite, mobil) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", ...(mobil ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector('.side [data-view="plan"]').click());
  await page.waitForSelector("[data-anker='wochenplan.inhalt'] summary", { state: "attached", timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => { const d = document.querySelector("[data-anker='wochenplan.inhalt']"); d.scrollIntoView({ block: "center" }); d.open = true; });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => { const d = document.querySelector("[data-anker='wochenplan.inhalt']"), l = d.querySelector(".wm-inhalt-liste").getBoundingClientRect(), s = d.querySelector("summary").getBoundingClientRect();
    return { vw: document.documentElement.clientWidth, offen: d.open, links: Math.round(l.left), rechts: Math.round(l.right), sLinks: Math.round(s.left), sRechts: Math.round(s.right), eintraege: d.querySelectorAll(".wm-inhalt-liste button").length,
      hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  await ctx.close();
  return m;
}

describe("css-m-plan-inhalt · Wochenplan › « Baustellen ▾ » : la liste s'ouvre DANS l'écran (390 px)", () => {
  it("390 px : toute la liste entre 0 et la largeur de l'écran", async () => {
    const m = await inhalt(390, true);
    expect(m.offen).toBe(true);
    expect(m.eintraege).toBeGreaterThan(0);
    expect(m.links, `liste ${m.links}..${m.rechts}, bouton ${m.sLinks}..${m.sRechts}`).toBeGreaterThanOrEqual(0);
    expect(m.rechts).toBeLessThanOrEqual(m.vw);
    expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
  }, 240000);

  it("témoin 1280 px : la liste reste ancrée à droite du bouton, dans l'écran", async () => {
    const m = await inhalt(1280, false);
    expect(m.offen).toBe(true);
    expect(Math.abs(m.rechts - m.sRechts), `liste ${m.links}..${m.rechts}, bouton ${m.sLinks}..${m.sRechts}`).toBeLessThanOrEqual(1);
    expect(m.links).toBeGreaterThanOrEqual(0);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
