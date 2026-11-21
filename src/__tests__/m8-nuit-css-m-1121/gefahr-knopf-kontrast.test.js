// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-gefahr-knopf (base 8986bb8c7f) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=dispo&welt=komm, profil Administrator,
//  réseau bloqué hors 127.0.0.1) : Alle Aufgaben › « ✕ Stornieren » ouvre la boîte de confirmation
//  « Aufgabe stornieren? » (components/Bestaetigen.jsx). Son bouton dangereux « Ja, stornieren » est un
//  .btn-prim (encre #221A08, celle de l'or) dont SEUL le fond est repeint en ligne (C.red, #8E2A2A) :
//  encre sombre sur rouge sombre = 2,06:1, en clair comme en sombre, à 390 px comme à 1280 px.
//  La boîte est celle de toutes les confirmations dangereuses de l'app (gefahr = true par défaut).
//  Le banc ouvre la boîte et la mesure ; il ne clique JAMAIS le bouton dangereux.
//
//  ROUGE : < 4,5:1.   VERT : ≥ 4,5:1 dans les deux thèmes ; « Abbrechen » inchangé (témoin).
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

const MESSEN = (klassen) => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  // fond : première couche opaque en remontant ; un dégradé (clair, .kf-vorschlag) ne se mesure pas ici
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  const aus = [];
  for (const k of klassen) for (const e of document.querySelectorAll(k)) {
    if (!(e.getBoundingClientRect().width > 0)) continue;
    const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e);
    const ratio = b ? Math.round(((Math.max(lum(f), lum(b)) + 0.05) / (Math.min(lum(f), lum(b)) + 0.05)) * 100) / 100 : null;
    aus.push({ text: (e.innerText || "").trim(), klasse: k, farbe: s.color, fond: b ? "rgb(" + b.join(",") + ")" : "dégradé", ratio });
  }
  return aus;
};

async function boite(breite, dunkel) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, hasTouch: breite < 600, isMobile: breite < 600, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view=todosall]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=todosall]").click());
  const stornieren = (e) => e.getBoundingClientRect().width > 0 && /^✕\s*Stornieren$/.test((e.innerText || "").trim());
  await page.waitForFunction(`[...document.querySelectorAll("button")].some(${stornieren})`, null, { timeout: 60000 });
  await page.evaluate(`[...document.querySelectorAll("button")].find(${stornieren}).click()`);
  await page.waitForFunction(() => [...document.querySelectorAll("button.btn-prim")].some((e) => e.getBoundingClientRect().width > 0 && (e.innerText || "").trim() === "Ja, stornieren"), null, { timeout: 60000 });
  await page.waitForTimeout(600);
  const alle = (await page.evaluate(MESSEN, ["button.btn-prim"])).filter((x) => x.text === "Ja, stornieren");
  const thema = await page.evaluate(() => document.documentElement.dataset.theme);
  await ctx.close();
  return { thema, alle };
}

describe.each([390, 1280])("css-gefahr-knopf · boîte de confirmation dangereuse à %i px", (breite) => {
  it.each([["clair", false, "light"], ["sombre", true, "dark"]])("%s : « Ja, stornieren » se lit (≥ 4,5:1)", async (_, dunkel, thema) => {
    const m = await boite(breite, dunkel);
    expect(m.thema).toBe(thema);
    expect(m.alle.length).toBe(1);
    const x = m.alle[0];
    expect(x.ratio, `« Ja, stornieren » ${x.farbe} sur ${x.fond} = ${x.ratio}`).toBeGreaterThanOrEqual(4.5);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
