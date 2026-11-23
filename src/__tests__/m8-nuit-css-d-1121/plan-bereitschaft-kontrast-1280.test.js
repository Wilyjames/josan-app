// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-plan-bereitschaft (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Wochenplan (?dev=dispo, profil Administrator, fenêtre 1280 × 800), un Kasten ouvert (.k2-detail) :
//  l'en-tête de chaque jour porte deux pastilles à texte BLANC sur une couleur posée en ligne par l'écran
//  (App.jsx l. 10181 et 10228) : la Bereitschaft (« ⚙ 87% · Beobachten ») et l'Ampel de clôture.
//   · BEREITSCHAFT_FARBE.beobachten #B0893C : blanc dessus = 3,24:1 ;
//   · BEREITSCHAFT_FARBE.heute et AMPEL_FARBE.gelb #B06A22 : 4,26:1.
//  Les deux thèmes sont touchés (la couleur est en ligne). Seuil : 4,5:1.
//
//  ROUGE : une pastille < 4,5:1.   VERT : toutes les couleurs des deux tables ≥ 4,5:1 sous du blanc,
//  et à l'écran chaque pastille du Kasten ouvert ≥ 4,5:1, en clair et en sombre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BEREITSCHAFT_FARBE } from "../../lib/bereitschaft.js";
import { AMPEL_FARBE } from "../../modules/durchfuehrung/abschluss.js";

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

async function glocke(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage(); await page.clock.setFixedTime(new Date("2026-11-21T04:03:46+01:00"));   // n°1051 (23.11) : l'horloge de la page figée à l'heure du lot 8cd7321694 — la Stufe dépend de stundenBisStart (bereitschaft.js), la journée de démo à 87 % reste « Beobachten »
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-plan']").click());
  await page.locator(".geld-banner .linkbtn").filter({ hasText: "mehrfach eingeplant" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".k2-detail .k2-dayh .wchip", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return { thema: document.documentElement.dataset.theme, hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      namen: [...document.querySelectorAll(".k2-detail .k2-dayh .wchip")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
        return { text: e.className + " " + e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; }) };
  });
  await ctx.close();
  return m;
}

const lumH = (h) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const n = parseInt(h.slice(1), 16); return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
const unterWeiss = (h) => Math.round((1.05 / (lumH(h) + 0.05)) * 100) / 100;

describe("css-d-plan-bereitschaft · les pastilles blanches du Kasten ouvert se lisent (≥ 4,5:1)", () => {
  it("chaque couleur de BEREITSCHAFT_FARBE et d'AMPEL_FARBE porte du blanc à ≥ 4,5:1", () => {
    for (const [k, h] of [...Object.entries(BEREITSCHAFT_FARBE), ...Object.entries(AMPEL_FARBE)]) expect(unterWeiss(h), `${k} ${h}`).toBeGreaterThanOrEqual(4.5);
  });

  it("clair : chaque pastille de l'en-tête de jour ≥ 4,5:1, dont une « Beobachten »", async () => {
    const m = await glocke(false);
    expect(m.thema).toBe("light");
    expect(m.namen.some((n) => n.text.includes("Beobachten"))).toBe(true);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(m.hScroll).toBeLessThanOrEqual(0);
  }, 240000);

  it("sombre : chaque pastille de l'en-tête de jour ≥ 4,5:1", async () => {
    const m = await glocke(true);
    expect(m.thema).toBe("dark");
    expect(m.namen.some((n) => n.text.includes("Beobachten"))).toBe(true);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
