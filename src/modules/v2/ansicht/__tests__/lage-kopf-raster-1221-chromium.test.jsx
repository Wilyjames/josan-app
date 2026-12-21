// ============================================================
//  fix:v2_lage_kopf_raster_1221 (21.12.2026, hotfix du Chef sur capture de la prod ffc286162c) — banc.
//  ① AUS (absente, « aus », « AN », true, "", carte illisible) : kopfRasterDazu() rend null → Lage identique à l'octet.
//  ② AN : une seule balise style, la règle sous @container v2e ; 0 px hors 1px, 0 lookbehind.
//  ③ Chromium, 1280 et 390, DOM SYNTHÉTIQUE (aucune donnée réelle) : la feuille V2 réelle + le haut de la Lage avec 6 gestes.
//     AN : la phrase garde au moins 40 % de la carte à 1280 et « Bestätigung » tient sur une ligne ;
//     contre-épreuve AUS : la phrase est écrasée (< 25 % de la carte), c.-à-d. le défaut de la capture est bien reproduit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2E_CSS, V2E_ECHT_CSS } from "../stil.js";
import { LAGE_KOPF_RASTER, KOPF_RASTER_CSS, kopfRasterDazu, kopfRasterAn } from "../lage/kopfRaster1221.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));

describe("fix:v2_lage_kopf_raster_1221 — clé", () => {
  it("① AUS : null pour toute valeur autre que « an »", () => {
    for (const v of [undefined, "aus", "AN", true, "", "ein"]) {
      karte(v === undefined ? {} : { [LAGE_KOPF_RASTER]: v });
      expect(kopfRasterAn()).toBe(false);
      expect(kopfRasterDazu()).toBe(null);
    }
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(kopfRasterDazu()).toBe(null);
  });
  it("② AN : une balise style, règle sous @container v2e, sans px ni lookbehind", () => {
    karte({ [LAGE_KOPF_RASTER]: "an" });
    const html = r(kopfRasterDazu());
    expect(html).toBe(`<style data-v2l-kopfraster="">${KOPF_RASTER_CSS}</style>`);
    expect(KOPF_RASTER_CSS.startsWith("@container v2e (min-width:40rem){")).toBe(true);
    expect(KOPF_RASTER_CSS.replace(/(^|[^0-9.])1px/g, "")).not.toMatch(/\d(\.\d+)?px/);
    expect(KOPF_RASTER_CSS).not.toMatch(/\(\?<[=!]/);
  });
});

const GESTEN = ["Schichten prüfen", "Offene Schichten", "Überfällige filtern · 0", "Stornos finden · 0", "Ursache prüfen", "Optionen vergleichen"];
const KOPF = `<section class="v2e"><div class="v2e-karte" data-held=""><div class="v2e-top"><div class="v2e-stapel">`
  + `<p class="v2e-satz" data-v2-satz="" data-ton="ungemessen">Bestätigung nicht gemessen</p>`
  + `<p class="v2e-leise"><span class="v2e-zahl">Geplant und Bestätigt</span> · nicht gemessen · davon fällig: nicht gemessen</p></div>`
  + `<div class="v2e-reihe">${GESTEN.map((g) => `<button type="button" class="v2e-knopf">${g}</button>`).join("")}</div></div></div></section>`;
const seite = (an) => `<!doctype html><html><head><style>:root{--fs-3xl:2rem;--fs-sm:.875rem;--fs-xs:.75rem}body{margin:0;font-family:sans-serif}</style>`
  + `<style>${V2E_CSS + V2E_ECHT_CSS}</style>${an ? `<style>${KOPF_RASTER_CSS}</style>` : ""}</head><body>${KOPF}</body></html>`;

let browser = null; let page = null;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch({ args: ["--headless", "--no-sandbox"] });
  const ctx = await browser.newContext(); await ctx.route(/^https?:\/\//, (x) => x.abort());
  page = await ctx.newPage();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

async function mess(an, breite) {
  await page.setViewportSize({ width: breite, height: 900 });
  await page.setContent(seite(an));
  return page.evaluate(() => {
    const k = document.querySelector(".v2e-karte").getBoundingClientRect();
    const s = document.querySelector(".v2e-stapel").getBoundingClientRect();
    const satz = document.querySelector(".v2e-satz");
    const zeile = parseFloat(getComputedStyle(satz).lineHeight);
    const knoepfe = [...document.querySelectorAll(".v2e-knopf")].map((b) => b.getBoundingClientRect());
    const ueberlauf = knoepfe.some((b) => b.right > k.right + 0.5);
    return { anteil: s.width / k.width, zeilen: Math.round(satz.getBoundingClientRect().height / zeile), ueberlauf };
  });
}

describe("fix:v2_lage_kopf_raster_1221 — Chromium", () => {
  it("③ 1280 AN : la phrase garde ≥ 40 % et tient sur ≤ 2 lignes ; aucun bouton hors de la carte", async () => {
    const m = await mess(true, 1280);
    expect(m.anteil).toBeGreaterThanOrEqual(0.4);
    expect(m.zeilen).toBeLessThanOrEqual(2);
    expect(m.ueberlauf).toBe(false);
  }, 60000);
  it("③ contre-épreuve 1280 AUS : le défaut de la capture (phrase écrasée : moins de 25 % de la carte, mesuré 19 %)", async () => {
    const m = await mess(false, 1280);
    expect(m.anteil).toBeLessThan(0.25);
  }, 60000);
  it("③ 390 AN = 390 AUS (sous 40rem la règle ne joue pas)", async () => {
    const a = await mess(true, 390); const b = await mess(false, 390);
    expect(a).toEqual(b);
  }, 60000);
});
