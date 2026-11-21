// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-uk-tabellen (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=dispo&welt=komm, profil Administrator, 390 × 844
//  tactile, réseau bloqué hors 127.0.0.1) : Unterkunft › « Alle … im Bedarf öffnen → » (Wochenbedarf)
//  et › « Verträge & Zahlungen » (Buchhaltung, Prognose). Les trois table.tbl mesurent 561 à 617 px ;
//  elles ne sont dans aucun conteneur défilant et .content les coupe (overflow-x:clip) : les colonnes
//  « offen », « Status », « Suche » (lien « Umkreis 30 km »), « Kosten », « Abweichung » sont hors
//  écran et rien ne permet de les amener à l'écran.
//
//  ROUGE : la dernière colonne ne peut pas être amenée dans la fenêtre.
//  VERT  : chaque tableau défile dans sa propre boîte ; la page, elle, ne défile toujours pas de côté.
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

const TABELLEN = "[data-anker='unterkunft.wochenbedarf'] table.tbl, [data-anker='unterkunft.buchhaltung'] table.tbl";

// pour chaque tableau : on demande au navigateur d'amener la dernière colonne à l'écran, puis on mesure son bord droit
const LETZTE_SPALTE = (sel) => {
  const vw = document.documentElement.clientWidth;
  return [...document.querySelectorAll(sel)].filter((t) => t.getBoundingClientRect().width > 0).map((t) => {
    const th = [...t.querySelectorAll("thead th")].pop();
    th.scrollIntoView({ block: "center", inline: "end" });
    const r = th.getBoundingClientRect();
    return { spalte: th.textContent.trim(), rechts: Math.round(r.right), vw, seite: document.documentElement.scrollWidth - vw };
  });
};

async function unterkunft(knopf) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view=unterkunft]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=unterkunft]").click());
  await page.waitForFunction((k) => [...document.querySelectorAll("button, a")].some((e) => e.getBoundingClientRect().width > 0 && (e.innerText || "").includes(k)), knopf, { timeout: 60000 });
  await page.evaluate((k) => [...document.querySelectorAll("button, a")].find((e) => e.getBoundingClientRect().width > 0 && (e.innerText || "").includes(k)).click(), knopf);
  await page.waitForSelector(TABELLEN, { timeout: 60000 });
  await page.waitForTimeout(700);
  const m = await page.evaluate(LETZTE_SPALTE, TABELLEN);
  await ctx.close();
  return m;
}

describe("css-m-uk-tabellen · Unterkunft à 390 px : la dernière colonne de chaque tableau s'atteint", () => {
  it.each([["Wochenbedarf", "im Bedarf öffnen"], ["Buchhaltung et Prognose", "Verträge & Zahlungen"]])("%s", async (_, knopf) => {
    const m = await unterkunft(knopf);
    expect(m.length).toBeGreaterThan(0);
    for (const t of m) {
      expect(t.rechts, `colonne « ${t.spalte} » : bord droit à ${t.rechts} px pour une fenêtre de ${t.vw} px`).toBeLessThanOrEqual(t.vw + 1);
      expect(t.seite, "la page ne défile pas de côté").toBeLessThanOrEqual(0);
    }
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
