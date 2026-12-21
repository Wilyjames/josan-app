// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-sombre-ln-rechnung (base N2 2fa30c8c64) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=dispo&welt=komm, profil Administrator, 390 × 844 tactile,
//  réseau bloqué hors 127.0.0.1), Leistungsnachweise › Rechnungen › ② Zuordnungs-Modus « 🗓 Leistungszeitraum » :
//  la ligne « 🗓 Einsatzzeitraum lt. Rechnung: 16.11.26 – 22.11.26 · Von/Bis vorbelegt » (12 px) porte le vert
//  C.green en ligne (RechnungAbgleich.jsx). Clair : rgb(42,107,69) sur #EEEAE1 = 5,32:1. Sombre : le même vert
//  sur #1B222D = 2,5:1 — la période de la facture ne se lit pas. Les deux lignes voisines (ambre) passent
//  déjà par lesbar() ; celle-ci a été oubliée.
//
//  ROUGE : en thème sombre, la ligne est sous 4,5:1.
//  VERT  : ≥ 4,5:1 en sombre (lesbar : même couleur en clair, éclaircie en sombre).
//  TÉMOIN : en clair, l'encre reste rgb(42, 107, 69), octet pour octet.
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

const MESSEN = () => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  return [...document.querySelectorAll(".ln-panel .fns")].filter((e) => /Einsatzzeitraum lt\. Rechnung/.test(e.textContent)).flatMap((e) => [e, e.querySelector("b")]).map((e) => {
    const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e);
    return { tag: e.tagName, text: e.textContent.trim().slice(0, 40), farbe: "rgb(" + f.join(", ") + ")", fond: b ? "rgb(" + b.join(",") + ")" : "dégradé",
      ratio: b ? Math.round(((Math.max(lum(f), lum(b)) + 0.05) / (Math.min(lum(f), lum(b)) + 0.05)) * 100) / 100 : null };
  });
};

async function rechnungen(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  for (let n = 0; n < 480 && !(await page.locator(".side [data-view=ln]").count()); n++) {
    const p = page.getByText("Administrator", { exact: true }).first();
    if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(250);
  }
  await page.waitForSelector(".side [data-view=ln]", { state: "attached", timeout: 10000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=ln]").click());
  const klick = async (re) => {
    await page.waitForFunction((q) => [...document.querySelectorAll("button")].some((e) => new RegExp(q).test(e.textContent.trim())), re, { timeout: 60000 });
    await page.evaluate((q) => [...document.querySelectorAll("button")].find((e) => new RegExp(q).test(e.textContent.trim())).click(), re);
  };
  await klick("^Rechnungen");
  await klick("Leistungszeitraum$");
  await page.waitForFunction(() => [...document.querySelectorAll(".ln-panel .fns")].some((e) => /Einsatzzeitraum lt\. Rechnung/.test(e.textContent)), null, { timeout: 60000 });
  await page.waitForTimeout(500);
  const theme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  const zeilen = await page.evaluate(MESSEN);
  await ctx.close();
  return { theme, zeilen };
}

describe("css-sombre-ln-rechnung · « Einsatzzeitraum lt. Rechnung » ist im dunklen Thema lesbar (LNW › Rechnungen, 390 px)", () => {
  it("dunkel : die Zeile und ihr Datum haben mindestens 4,5:1", async () => {
    const { theme, zeilen } = await rechnungen(true);
    expect(theme).toBe("dark");
    expect(zeilen.length, "le monde komm porte une facture avec Leistungszeitraum dans la semaine").toBe(2);
    for (const z of zeilen) expect(z.ratio, `${z.tag} « ${z.text} » : ${z.farbe} sur ${z.fond}`).toBeGreaterThanOrEqual(4.5);
  }, 240000);

  it("témoin hell : das Grün bleibt rgb(42, 107, 69), mindestens 4,5:1", async () => {
    const { theme, zeilen } = await rechnungen(false);
    expect(theme).not.toBe("dark");
    expect(zeilen.length).toBe(2);
    for (const z of zeilen) { expect(z.farbe).toBe("rgb(42, 107, 69)"); expect(z.ratio).toBeGreaterThanOrEqual(4.5); }
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
