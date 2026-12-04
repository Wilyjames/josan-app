// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-206-nummer (n°206 / FILE n°300, OUI M3 xcf4 point 2) sur HN6+7 b62be1f409 — BANC ROUGE PUIS VERT.
//
//  MA-App (?dev=ma&welt=palette&mid=ma-13) → Plan → « Vorherige Woche » → une Schicht : tuiles « SAP-Nr. », « Share-ID », « A-Nr. ».
//  À 1280 px le panneau fait 391 px, trois tuiles de 125 px ; la place de l'icône « kopieren » est déjà gardée
//  (ma-app.js l. 1388, padding-right 38 px), le numéro est en ellipse — mais SANS title : « 450012… » (99 px pour 75 px)
//  et « SH-4M… » (76 px pour 75 px) ne se lisent nulle part.
//  Remède (M3) : place de l'icône réservée + ellipse + title → Plan.jsx l. 593, title={v} sur le numéro.
//
//  ROUGE : à 1280 px, un numéro coupé n'a pas de title.   VERT : tout numéro coupé porte son title complet.
//  TÉMOINS (1280 et 375, clair et sombre) : le bouton ne recouvre jamais le numéro, une ligne, aucun défilement
//  horizontal ; mise en page inchangée : 3 tuiles de 125 px à 1280, 2 colonnes à 375.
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

async function blatt(breite, mobil, dunkel) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin",
    ...(mobil ? { hasTouch: true, isMobile: true } : {}) });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  // M13, 04.12 (même cause que treffpunkt-ellipse-390, 8a62eb4776) : le monde palette vit la semaine du lundi
  // 09.11.2026 (PALETTE_MONTAG). « Vorherige Woche » depuis la semaine COURANTE n'y tombait que du 16 au 22.11 :
  // rouge à coup sûr depuis le 23.11. L'horloge du navigateur est fixée au vendredi 20.11.2026 10:00 (Berlin).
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
  thema: document.documentElement.dataset.theme,
  hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  spalten: getComputedStyle(document.querySelector(".mx-nums")).gridTemplateColumns.split(" ").length,
  kacheln: [...document.querySelectorAll(".mx-nums .mx-num")].map((e) => { const b = e.querySelector("b"); const c = e.querySelector(".mx-cpy");
    const r = document.createRange(); r.selectNodeContents(b); const t = r.getBoundingClientRect();
    return { label: e.querySelector("small").textContent, wert: b.textContent, title: b.getAttribute("title"), breite: Math.round(e.getBoundingClientRect().width),
      abgeschnitten: b.scrollWidth > b.clientWidth, zeilen: Math.round(t.height / parseFloat(getComputedStyle(b).lineHeight) || 1),
      zahlRechts: b.getBoundingClientRect().right, knopfLinks: c ? c.getBoundingClientRect().left : null }; }),
}));

describe("css-d-206-nummer · ein abgeschnittener Kachelnummer trägt seinen ganzen Wert als title, der Kopierknopf deckt ihn nie", () => {
  for (const [breite, mobil] of [[1280, false], [375, true]]) {
    for (const dunkel of [false, true]) {
      it(`${breite} px, ${dunkel ? "sombre" : "clair"} : numéro coupé ⇒ title complet ; bouton à côté ; mise en page inchangée`, async () => {
        const { ctx, page } = await blatt(breite, mobil, dunkel);
        const m = await messe(page);
        await ctx.close();
        expect(m.thema).toBe(dunkel ? "dark" : "light");
        expect(m.kacheln.map((k) => k.label), "le monde palette porte les trois tuiles").toEqual(["SAP-Nr.", "Share-ID", "A-Nr."]);
        if (breite === 1280) {   // trois tuiles (tête de ce lot) ou deux colonnes (avec n°225, m8/nuit-css-mx-nums-1121) : le title vaut dans les deux cas
          expect([2, 3], "deux ou trois colonnes").toContain(m.spalten);
          if (m.spalten === 3) {
            expect(m.kacheln.some((k) => k.abgeschnitten), "prémisse : à trois tuiles, au moins un numéro est coupé").toBe(true);
            expect(m.kacheln.map((k) => k.breite), "tuiles inchangées").toEqual([125, 125, 125]);
          }
        } else {
          expect(m.spalten, "deux colonnes au téléphone").toBe(2);
        }
        for (const k of m.kacheln) {
          if (k.abgeschnitten) expect(k.title, `« ${k.label} » ${k.wert} coupé : title complet`).toBe(k.wert);
          expect(k.zeilen, `« ${k.label} » : une ligne`).toBe(1);
          expect(k.knopfLinks, `« ${k.label} » : bouton kopieren présent`).not.toBeNull();
          expect(k.zahlRechts, `« ${k.label} » : le bouton ne recouvre pas le numéro`).toBeLessThanOrEqual(k.knopfLinks);
        }
        expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
        expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
      }, 240000);
    }
  }
});
