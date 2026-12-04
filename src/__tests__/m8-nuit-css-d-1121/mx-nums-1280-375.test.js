// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-mx-nums (n°225, M6 atju point 6, F3) sur 726322de76 — BANC ROUGE PUIS VERT.
//
//  MA-App (?dev=ma&welt=palette&mid=ma-13) → Plan → « Vorherige Woche » → une Schicht : tuiles « SAP-Nr. », « Share-ID », « A-Nr. ».
//  La grille à 152 px mini (ma-app.js l. 1388) ne valait qu'au téléphone (@media max-width:560px) : à 1280 px le panneau
//  de 391 px gardait trois tuiles de 125 px et « 4500120017 » (99 px de texte) n'avait que 75 px → « 450012… ».
//  Remède : la règle sort du @media (téléphone = desktop), même ligne dans le générateur palette-zu-modul.cjs l. 412.
//
//  ROUGE : à 1280 px un numéro de tuile est coupé (scrollWidth > clientWidth, sans tolérance).
//  VERT  : à 1280 et 375 px, clair et sombre, aucun numéro coupé, une ligne, le bouton kopieren à côté, aucun défilement horizontal.
//  TÉMOIN : 375 px garde ses deux colonnes de 166 px (téléphone inchangé).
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
  thema: document.documentElement.dataset.theme,
  hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  spalten: getComputedStyle(document.querySelector(".mx-nums")).gridTemplateColumns.split(" ").length,
  kacheln: [...document.querySelectorAll(".mx-nums .mx-num")].map((e) => { const b = e.querySelector("b"); const c = e.querySelector(".mx-cpy");
    const r = document.createRange(); r.selectNodeContents(b); const t = r.getBoundingClientRect();
    return { label: e.querySelector("small").textContent, wert: b.textContent, title: b.getAttribute("title"), breite: Math.round(e.getBoundingClientRect().width),
      abgeschnitten: b.scrollWidth > b.clientWidth, zeilen: Math.round(t.height / parseFloat(getComputedStyle(b).lineHeight) || 1),
      zahlRechts: b.getBoundingClientRect().right, knopfLinks: c ? c.getBoundingClientRect().left : null }; }),
}));

describe("css-mx-nums · SAP-Nr., Share-ID et A-Nr. se lisent en entier dans la feuille de Schicht, au grand écran comme au téléphone", () => {
  for (const [breite, mobil] of [[1280, false], [390, true], [375, true]]) {
    for (const dunkel of [false, true]) {
      it(`${breite} px, ${dunkel ? "sombre" : "clair"} : aucun numéro coupé, bouton à côté, aucun défilement`, async () => {
        const { ctx, page } = await blatt(breite, mobil, dunkel);
        const m = await messe(page);
        await ctx.close();
        expect(m.thema).toBe(dunkel ? "dark" : "light");
        expect(m.kacheln.map((k) => k.label), "le monde palette porte les trois tuiles").toEqual(["SAP-Nr.", "Share-ID", "A-Nr."]);
        expect(m.kacheln[0].wert, "numéro SAP de dix chiffres").toMatch(/^\d{10}$/);
        expect(m.spalten, "deux colonnes à toutes largeurs").toBe(2);
        if (breite < 400) expect(m.kacheln.map((k) => k.breite), "téléphone inchangé").toEqual(breite === 390 ? m.kacheln.map((k) => k.breite).fill(m.kacheln[0].breite) : [166, 166, 166]);
        for (const k of m.kacheln) {
          expect(k.abgeschnitten, `« ${k.label} » ${k.wert} n'est pas coupé`).toBe(false);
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
