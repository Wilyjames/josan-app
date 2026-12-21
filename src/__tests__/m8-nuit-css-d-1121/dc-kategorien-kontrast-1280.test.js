// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-dc-kategorien (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Datencenter (?dev=dispo, profil Einsatzleitung, fenêtre 1280 × 800) › « ⇅ Kategorien ordnen » :
//  sous la liste « Reihenfolge der Kategorien », la note « Gilt für die Sortierung nach Kategorie. »
//  (.fns, DatencenterView.jsx l. 608) porte une opacité de .75 posée en ligne : 3,01:1 en clair
//  (encre #5F6672 estompée sur #EEEAE1), 3,73:1 en sombre. La mesure tient compte de l'opacité.
//
//  ROUGE : < 4,5:1 dans les deux thèmes.   VERT : ≥ 4,5:1 dans les deux thèmes.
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

async function glocke(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Einsatzleitung/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-datencenter']").click());
  await page.locator("button").filter({ hasText: "Kategorien ordnen" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".ln-panel .fns", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return { thema: document.documentElement.dataset.theme, hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      namen: [...document.querySelectorAll(".ln-panel > .fns")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const s = getComputedStyle(e), b = fond(e); let op = 1; for (let p = e; p; p = p.parentElement) op *= +getComputedStyle(p).opacity; const f = rgb(s.color).slice(0, 3).map((v, i) => v * op + b[i] * (1 - op)), a = lum(f), c = lum(b);
        return { text: e.className + " " + e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; }) };
  });
  await ctx.close();
  return m;
}

describe("css-d-dc-kategorien · la note sous « Reihenfolge der Kategorien » se lit (≥ 4,5:1) à 1280 px", () => {
  it("clair : la note ≥ 4,5:1, opacité comprise", async () => {
    const m = await glocke(false);
    expect(m.thema).toBe("light");
    expect(m.namen.some((n) => n.text.includes("Gilt für die Sortierung"))).toBe(true);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(m.hScroll).toBeLessThanOrEqual(0);
  }, 240000);

  it("sombre : la note ≥ 4,5:1, opacité comprise", async () => {
    const m = await glocke(true);
    expect(m.thema).toBe("dark");
    expect(m.namen.length).toBeGreaterThan(0);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
