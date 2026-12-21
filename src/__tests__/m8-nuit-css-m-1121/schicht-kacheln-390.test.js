// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-schicht-kacheln (base N2 2fa30c8c64) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=ma&welt=palette&mid=ma-13, 390 × 844 tactile,
//  réseau bloqué hors 127.0.0.1), Mitarbeiter → Plan → « Vorherige Woche » → une carte de Schicht :
//  la feuille porte trois tuiles (.mx-nums > .mx-num) « SAP-Nr. », « Share-ID », « A-Nr. » de 113 px.
//  Le numéro (b, une ligne, ellipse) n'a que 63 px : « 4500… » pour 4500120017 (102 px de texte),
//  « SH-4… » pour SH-4M9D (77 px). Le bouton « kopieren » marche, mais le numéro ne se LIT pas.
//
//  ROUGE : à 390 px, le numéro d'une tuile déborde de sa boîte (scrollWidth > clientWidth) : il est coupé.
//  VERT  : la tuile est assez large pour un numéro SAP de dix chiffres ET son bouton (grille à deux rangs).
//  TÉMOINS : le numéro reste sur UNE ligne, le bouton « kopieren » ne le recouvre pas, aucun défilement horizontal ;
//  à 1280 px la grille garde ses TROIS tuiles par rang (F3, 21.11 : pas de changement de mise en page au grand écran).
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

async function blatt(breite, mobil) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin",
    ...(mobil ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  // M13, 04.12 : le monde palette vit la semaine du lundi 09.11.2026 (PALETTE_MONTAG, seedPalette.plan.js).
  // « Vorherige Woche » depuis la semaine COURANTE n'y tombait que du 16 au 22.11 : rouge à coup sûr
  // depuis le 23.11 (aucune .mx-sc-tp). Horloge du navigateur fixée au vendredi 20.11.2026 10:00 (Berlin),
  // comme treffpunkt-ellipse-390 : la semaine précédente est celle de la palette.
  await page.clock.setFixedTime(new Date("2026-11-20T10:00:00+01:00"));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.locator("[data-anker=ma-tab-plan]").first().click();
  await page.getByRole("button", { name: "Vorherige Woche" }).click({ timeout: 60000 });
  await page.waitForSelector(".mx-sc-tp", { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.locator(".mx-sc-tp").first().click();
  await page.waitForSelector(".mx-nums .mx-num b", { timeout: 60000 });
  await page.waitForTimeout(800);
  return { ctx, page };
}
const messe = (page) => page.evaluate(() => ({
  hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  spalten: getComputedStyle(document.querySelector(".mx-nums")).gridTemplateColumns.split(" ").length,
  kacheln: [...document.querySelectorAll(".mx-nums .mx-num")].map((e) => { const b = e.querySelector("b"); const c = e.querySelector(".mx-cpy");
    const r = document.createRange(); r.selectNodeContents(b); const t = r.getBoundingClientRect();
    return { label: e.querySelector("small").textContent, wert: b.textContent, platz: b.clientWidth, text: Math.ceil(t.width), zeilen: Math.round(t.height / parseFloat(getComputedStyle(b).lineHeight) || 1),
      abgeschnitten: b.scrollWidth > b.clientWidth + 1, textRechts: t.right, knopfLinks: c ? c.getBoundingClientRect().left : null }; }),
}));

describe("css-m-schicht-kacheln · SAP-Nr. und Share-ID sind im Schichtblatt ganz zu lesen (Mitarbeiter, Plan)", () => {
  for (const [breite, mobil] of [[390, true], [360, true]]) {
    it(`${breite} px : keine Kachelnummer ist abgeschnitten, eine Zeile, der Kopierknopf liegt daneben`, async () => {
      const { ctx, page } = await blatt(breite, mobil);
      const m = await messe(page);
      expect(m.kacheln.map((k) => k.label), "le monde palette porte les trois tuiles").toEqual(["SAP-Nr.", "Share-ID", "A-Nr."]);
      expect(m.kacheln[0].wert, "numéro SAP de dix chiffres").toMatch(/^\d{10}$/);
      for (const k of m.kacheln) {
        expect(k.abgeschnitten, `« ${k.label} » ${k.wert} : ${k.text} px de texte pour ${k.platz} px de place`).toBe(false);
        expect(k.zeilen, `« ${k.label} » : le numéro reste sur une ligne`).toBe(1);
        expect(k.knopfLinks, `« ${k.label} » : bouton kopieren présent`).not.toBeNull();
        expect(k.textRechts, `« ${k.label} » : le bouton ne recouvre pas le numéro`).toBeLessThanOrEqual(k.knopfLinks);
      }
      expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
      await ctx.close();
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }

  // n°225 (M6 atju, arbitrage F3 10:28Z) : ce témoin disait « trois colonnes » — le complément f3c4dbbee5 gardait trois tuiles au grand écran
  // sur une hypothèse fausse (à 1280 le SAP-Nr. veut 102 px et n'en a que 75 : coupé). La règle vaut désormais à toutes largeurs.
  it("témoin 1280 px : deux colonnes comme au téléphone, aucun numéro coupé (n°225, remplace f3c4dbbee5)", async () => {
    const { ctx, page } = await blatt(1280, false);
    const m = await messe(page);
    expect(m.kacheln.length).toBe(3);
    expect(m.spalten, "deux colonnes").toBe(2); expect(m.kacheln.filter((k) => k.abgeschnitten), "aucun numéro coupé").toEqual([]);
    await ctx.close();
  }, 240000);
});
