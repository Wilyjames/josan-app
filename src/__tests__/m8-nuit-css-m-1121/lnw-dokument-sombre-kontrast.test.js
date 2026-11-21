// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-sombre-lnw-dokument (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=dispo&welt=komm, profil Administrator,
//  réseau bloqué hors 127.0.0.1), thème SOMBRE, à 390 px comme à 1280 px :
//    Leistungsnachweise › « Sakra-Qualität », colonne « Ablehnquote » : l'encre est posée EN LIGNE
//      dans le JSX (rouge #8E2A2A sur #151B24 = 2,07:1 ; le vert #2A6B45 = 2,71:1) ;
//    document ouvert (« 📄 Dokument öffnen ») : titre de section .dka-block h5 et légende
//      .dka-sign-f small, gris #5F6672 sur #1B222D = 2,76:1.
//
//  ROUGE : sombre < 4,5:1.   VERT : sombre ≥ 4,5:1 ; clair : encre INCHANGÉE (témoin, couleur exacte).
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

const QUOTE = "[data-anker=lnb-sakra-qualitaet] td:last-child b";
const KLASSEN = [QUOTE, ".dka-block h5", ".dka-sign-f small"];
// encres du thème clair, telles qu'elles sont sur la base (témoin : le lot ne les change pas)
const HELL = { [QUOTE]: ["rgb(142, 42, 42)", "rgb(122, 90, 18)", "rgb(42, 107, 69)"], ".dka-block h5": ["rgb(95, 102, 114)", "rgb(28, 32, 39)"], ".dka-sign-f small": ["rgb(95, 102, 114)"] };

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
    aus.push({ klasse: k, farbe: s.color, fond: b ? "rgb(" + b.join(",") + ")" : "dégradé", ratio });
  }
  return aus;
};

async function lnw(breite, dunkel) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, hasTouch: breite < 600, isMobile: breite < 600, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  const zuLn = async () => {
    await page.goto(basis + "/?dev=dispo&welt=komm");
    // le choix du profil n'est demandé qu'au premier chargement
    for (let n = 0; n < 480 && !(await page.locator(".side [data-view=ln]").count()); n++) {
      const p = page.getByText("Administrator", { exact: true }).first();
      if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(250);
    }
    await page.waitForSelector(".side [data-view=ln]", { state: "attached", timeout: 10000 });
    await page.waitForTimeout(1200);
    await page.evaluate(() => document.querySelector(".side [data-view=ln]").click());
  };
  await zuLn();
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((e) => e.textContent.trim() === "Sakra-Qualität"), null, { timeout: 60000 });
  await page.evaluate(() => [...document.querySelectorAll("button")].find((e) => e.textContent.trim() === "Sakra-Qualität").click());
  await page.waitForSelector("[data-anker=lnb-sakra-qualitaet]", { timeout: 60000 });
  await page.waitForTimeout(600);
  const qualitaet = await page.evaluate(MESSEN, KLASSEN);
  await zuLn();
  await page.waitForFunction(() => [...document.querySelectorAll("button")].some((e) => /Dokument öffnen/.test(e.textContent)), null, { timeout: 60000 });
  await page.evaluate(() => [...document.querySelectorAll("button")].find((e) => /Dokument öffnen/.test(e.textContent)).click());
  await page.waitForSelector(".dka-block h5", { timeout: 60000 });
  await page.waitForTimeout(600);
  const dokument = await page.evaluate(MESSEN, KLASSEN);
  const thema = await page.evaluate(() => document.documentElement.dataset.theme);
  await ctx.close();
  return { thema, alle: [...qualitaet, ...dokument] };
}

describe.each([390, 1280])("css-sombre-lnw-dokument · Sakra-Qualität et document ouvert à %i px", (breite) => {
  it("sombre : la quote, le titre de section et la légende se lisent (≥ 4,5:1)", async () => {
    const m = await lnw(breite, true);
    expect(m.thema).toBe("dark");
    for (const k of KLASSEN) expect(m.alle.filter((x) => x.klasse === k).length, `${k} est à l'écran`).toBeGreaterThan(0);
    const schwach = m.alle.filter((x) => !(x.ratio >= 4.5)).map((x) => `${x.klasse} ${x.farbe} sur ${x.fond} = ${x.ratio}`);
    expect([...new Set(schwach)]).toEqual([]);
  }, 240000);

  it("clair : les encres sont inchangées (témoin)", async () => {
    const m = await lnw(breite, false);
    expect(m.thema).toBe("light");
    for (const k of KLASSEN) {
      const farben = [...new Set(m.alle.filter((x) => x.klasse === k).map((x) => x.farbe))];
      expect(farben.length, k).toBeGreaterThan(0);
      for (const f of farben) expect(HELL[k], `${k} ${f}`).toContain(f);
    }
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
