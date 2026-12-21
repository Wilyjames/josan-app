// ============================================================
//  css:v2_mz_heute_1221 (K-MZ-CSS, compte 3, 21.12.2026) — banc Chromium de « Heute zuerst » (Mein Zwilling).
//  Le rendu serveur réel de l'enveloppe `mitAudit104` (AUS et AN), posé dans Chromium avec le CSS de l'app (styles.js), à 390 et
//  1280, clair et sombre. AN mesuré : aucun débordement, aucun titre de plus de 2 lignes à 1280, titre ≤ --fs-md, détail au clic,
//  « + n weitere » s'ouvre ; 30 tâches : zone défilable à 1280 (barre fine), aucun double défilement à 390 ; l'alarme réelle
//  reste en haut, hors de la zone. Contre-épreuves : un titre sans limite et une zone défilable au téléphone sont VUS.
//  Captures avant / après : MZ_HEUTE_CAPTURES=1 → docs/captures/mz-heute-1221/ (sinon rien n'est écrit).
//  DONNÉES INVENTÉES (aucun nom de salarié, aucun montant, aucun motif d'absence). Aucune paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { css } from "../../../../styles.js";
import { chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import * as Jetzt from "../HeuteZuerst.jsx";
import { FAELLE, setzen, zuruecksetzen, rendu } from "./_heute1221Daten.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const ABLAGE = path.join(WURZEL, "docs/captures/mz-heute-1221");
const CAPTURES = process.env.MZ_HEUTE_CAPTURES === "1";
const RAHMEN = "html,body{margin:0;font-family:var(--jf);background:var(--grund);color:var(--tinte)}#wurzel{padding:1rem;max-width:60rem;margin:0 auto}";
const HTML = {};
let c;
beforeAll(async () => {
  for (const [n, d] of Object.entries(FAELLE)) {
    setzen(undefined); HTML[`aus:${n}`] = rendu(Jetzt, d);
    setzen("an"); HTML[`an:${n}`] = rendu(Jetzt, d);
  }
  zuruecksetzen();
  c = await chromiumOeffnen();
}, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(html, { breite, dunkel, extra = "" }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${RAHMEN}\n${extra}</style></head><body><div id="wurzel">${html}</div></body></html>`);
  page.anfragen = anfragen;
  return page;
}

/** Mesures de la carte, dans la page. */
const messen = () => {
  const karte = document.querySelector('[data-anker="v2.hz"]');
  const kr = karte.getBoundingClientRect();
  const ueber = [];
  for (const e of karte.querySelectorAll("*")) {
    if (e.tagName === "STYLE" || !e.checkVisibility()) continue;
    const r = e.getBoundingClientRect();
    if (r.right > kr.right + 0.5 || r.left < kr.left - 0.5) ueber.push(`${e.className || e.tagName} ${Math.round(r.left)}–${Math.round(r.right)}`);
  }
  const fsMd = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fs-md"));
  const titel = [...karte.querySelectorAll(".v2hz1221-titel")].filter((e) => e.checkVisibility()).map((e) => {
    const s = getComputedStyle(e); const lh = parseFloat(s.lineHeight);
    return { zeilen: Math.round(e.getBoundingClientRect().height / lh), fs: parseFloat(s.fontSize) };
  });
  const zone = karte.querySelector(".v2hz1221-zone");
  const zs = zone ? getComputedStyle(zone) : null;
  const alarm = karte.querySelector('.v2hz1221-gruppe[data-zustand="alarm"]');
  return {
    seiteBreit: document.documentElement.scrollWidth > window.innerWidth, ueber, fsMd, titel,
    zone: zone ? { scroll: zone.scrollHeight > zone.clientHeight + 1, overflowY: zs.overflowY, sbw: zs.scrollbarWidth, sbc: zs.scrollbarColor } : null,
    alarmOben: alarm ? (!zone || (!zone.contains(alarm) && alarm.getBoundingClientRect().top < zone.getBoundingClientRect().top)) : null,
    wiederholt: (karte.innerText.match(/überfällig ·/g) || []).length,
  };
};
const allesOeffnen = (page) => page.evaluate(() => { for (const d of document.querySelectorAll(".v2hz1221-mehr")) d.open = true; });

describe("Chromium · Heute zuerst · 390 / 1280 · clair / sombre", () => {
  it("Chromium est là (sinon le banc est ROUGE, jamais sauté)", () => { expect(c && c.browser, c && c.grund).toBeTruthy(); });
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`le cas du Chef (≥ 13 retards) · avant / après · ${wo}`, async () => {
      const vor = await seite(HTML["aus:WIE_PROD"], { breite, dunkel });
      const v = await vor.evaluate(messen);
      expect(v.wiederholt, "AUS : le défaut du Chef existe bien").toBeGreaterThanOrEqual(13);
      if (CAPTURES) { fs.mkdirSync(ABLAGE, { recursive: true }); await vor.locator('[data-anker="v2.hz"]').screenshot({ path: path.join(ABLAGE, `vorher-${wo}.png`) }); }
      await vor.context().close();
      const page = await seite(HTML["an:WIE_PROD"], { breite, dunkel });
      const m = await page.evaluate(messen);
      expect(m.wiederholt).toBe(0);
      expect(m.seiteBreit).toBe(false);
      expect(m.ueber).toEqual([]);
      expect(m.titel.length).toBeGreaterThan(0);
      for (const t of m.titel) { expect(t.fs).toBeLessThanOrEqual(m.fsMd); if (breite === 1280) expect(t.zeilen).toBeLessThanOrEqual(2); }
      if (CAPTURES) await page.locator('[data-anker="v2.hz"]').screenshot({ path: path.join(ABLAGE, `nachher-${wo}.png`) });
      // le détail : caché, puis visible au clic, avec « Ergebnis »
      const det = page.locator(".v2hz1221-detail").first();
      expect(await det.isVisible()).toBe(false);
      await page.locator(".v2hz1221-punkt summary").first().click();
      expect(await det.isVisible()).toBe(true);
      expect(await det.innerText()).toContain("Ergebnis:");
      // « + n weitere » s'ouvre ; tout reste mesuré
      const mehr = page.locator(".v2hz1221-mehr > summary").first();
      expect(await mehr.innerText()).toMatch(/^\+ \d+ weitere$/);
      await mehr.click();
      const m2 = await page.evaluate(messen);
      expect(m2.titel.length).toBeGreaterThan(m.titel.length);
      expect(m2.seiteBreit).toBe(false);
      expect(m2.ueber).toEqual([]);
      if (breite === 1280) for (const t of m2.titel) expect(t.zeilen).toBeLessThanOrEqual(2);
      if (CAPTURES) await page.locator('[data-anker="v2.hz"]').screenshot({ path: path.join(ABLAGE, `nachher-offen-${wo}.png`) });
      expect(page.anfragen).toEqual([]);
      await page.context().close();
    });
    it(`30 tâches + une alarme réelle · ${wo} : ${breite === 1280 ? "zone défilable, barre fine" : "aucun double défilement"}, alarme en haut`, async () => {
      const page = await seite(HTML["an:DREISSIG"], { breite, dunkel });
      await allesOeffnen(page);
      const m = await page.evaluate(messen);
      expect(m.alarmOben).toBe(true);
      expect(m.seiteBreit).toBe(false);
      expect(m.ueber).toEqual([]);
      if (breite === 1280) {
        expect(m.zone.overflowY).toBe("auto");
        expect(m.zone.scroll).toBe(true);
        expect(m.zone.sbw).toBe("thin");
        for (const t of m.titel) expect(t.zeilen).toBeLessThanOrEqual(2);
      } else {
        expect(m.zone.overflowY).toBe("visible");
        expect(m.zone.scroll).toBe(false);
      }
      if (CAPTURES) await page.locator('[data-anker="v2.hz"]').screenshot({ path: path.join(ABLAGE, `nachher-30-${wo}.png`) });
      await page.context().close();
    });
  }
});

describe("contre-épreuves (la mesure voit la faute)", () => {
  it("un titre sans limite de lignes, dans une colonne étroite, à 1280 → plus de 2 lignes VUES", async () => {
    const page = await seite(HTML["an:WIE_PROD"], { breite: 1280, dunkel: false, extra: ".v2hz[data-v2hz-1221] .v2hz1221-titel.v2hz1221-titel{display:block;-webkit-line-clamp:unset;max-width:5rem;flex:0 0 5rem}" });
    const m = await page.evaluate(messen);
    expect(Math.max(...m.titel.map((t) => t.zeilen))).toBeGreaterThan(2);
    await page.context().close();
  });
  it("une zone défilable au téléphone → double défilement VU ; un titre en --fs-lg → VU", async () => {
    const page = await seite(HTML["an:DREISSIG"], { breite: 390, dunkel: false, extra: ".v2hz[data-v2hz-1221] .v2hz1221-zone.v2hz1221-zone{max-height:10rem;overflow:auto}.v2hz[data-v2hz-1221] .v2hz1221-titel.v2hz1221-titel{font-size:calc(var(--fs-md) * 1.5)}" });
    await allesOeffnen(page);
    const m = await page.evaluate(messen);
    expect(m.zone.scroll).toBe(true);
    expect(Math.max(...m.titel.map((t) => t.fs))).toBeGreaterThan(m.fsMd);
    await page.context().close();
  });
  it("un débordement à droite → VU", async () => {
    const page = await seite(HTML["an:WIE_PROD"], { breite: 390, dunkel: false, extra: ".v2hz[data-v2hz-1221] .v2hz1221-frist{margin-right:-20rem}" });
    const m = await page.evaluate(messen);
    expect(m.ueber.length + (m.seiteBreit ? 1 : 0)).toBeGreaterThan(0);
    await page.context().close();
  });
});
