// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-chatname (posé sur css-m-chatname, b26c4f3315) — BANC ROUGE PUIS VERT.
//
//  Le même défaut que css-m-chatname, AU-DESSUS de 599 px : Mitarbeiter → Team → fil « BS-014 Nordring »,
//  fenêtre 1280 × 800 (souris, deux colonnes). Le NOM de l'expéditeur au-dessus d'une bulle reçue
//  (.mx-chat .mx-bm .mx-who, komm12-ma-premium.css:150) est #06cf9c sur le fond du fil #ece5dd : 1,6:1 en clair.
//  Le correctif mobile vit sous @media (max-width:599px) : à 1280 px la règle d'origine s'applique encore.
//
//  ROUGE : clair < 4,5:1.   VERT : clair ≥ 4,5:1 (le même vert « texte » #00695a que le mobile), sombre inchangé.
//  TÉMOINS : aucun défilement horizontal ; la barre de citation (même jeton --wa-zitat-b) ne change pas.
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

async function faden(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.locator("[data-anker=ma-tab-chat]").first().click();
  await page.locator("button.mx-trow", { hasText: "BS-014 Nordring" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".mx-chat .mx-bm .mx-who", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return { thema: document.documentElement.dataset.theme, zitat: getComputedStyle(document.querySelector(".maapp")).getPropertyValue("--wa-zitat-b").trim(), hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      namen: [...document.querySelectorAll(".mx-chat .mx-bm .mx-who")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
        return { text: e.textContent.trim().slice(0, 20), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; }) };
  });
  await ctx.close();
  return m;
}

describe("css-d-chatname · le nom de l'expéditeur d'un fil Team se lit (≥ 4,5:1) à 1280 px", () => {
  it("clair : chaque nom ≥ 4,5:1 sur le fond du fil", async () => {
    const m = await faden(false);
    expect(m.thema).toBe("light");
    expect(m.namen.length).toBeGreaterThan(0);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(m.hScroll).toBeLessThanOrEqual(0);
    expect(m.zitat.toLowerCase(), "le jeton de la barre de citation ne bouge pas").toBe("#06cf9c");
  }, 240000);

  it("sombre : chaque nom ≥ 4,5:1 (inchangé)", async () => {
    const m = await faden(true);
    expect(m.thema).toBe("dark");
    expect(m.namen.length).toBeGreaterThan(0);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
