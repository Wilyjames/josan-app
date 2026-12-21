// K-R3 (compte 3) — concept:v2_quellen_zeit_voll_1219 AN : l'heure de jugement avance d'elle-même. Vrai React, vrai Chromium
// (outil _chromium.js). L'horloge de la page est tenue par le banc (Date.now et setInterval remplacés AVANT le rendu) : on avance
// de 24 Std. + 1 Min. sans rien relire → le Wochenplan (maxAlter 24 Std.) devient « veraltet » au réveil de la minute.
// Clé AUS (même scène) : rien ne change. Données INVENTÉES (_echtWelt.js). TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const eingang = (voll) => `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { appStandMelden } from "src/modules/v2/anschluss/appStand.js";
import { QuellenBand } from "src/modules/v2/anschluss/QuellenBand.jsx";
import { alsProfil } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
const T0 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);
let t = T0 * 60000;
const wecker = [];
Date.now = () => t;
window.setInterval = (f, ms) => { wecker.push({ f, ms }); return wecker.length; };
window.clearInterval = () => {};
// concept:v2_echte_daten_1217 absente : QuellenBand est monté directement ; la lecture d'appoint ne part pas.
schalterLeserSetzen(() => ({ "concept:v2_quellen_zeit_1218": "an", "concept:v2_maxalter_1219": "an"${voll ? ', "concept:v2_quellen_zeit_voll_1219": "an"' : ""} }));
alsProfil("einsatzleiter");
appStandMelden(echtStand(), { an: () => true, jetzt: () => T0 });
createRoot(document.getElementById("wurzel")).render(h(QuellenBand));
window.__vor = (min) => { t += min * 60000; wecker.filter((w) => w.ms === 60000).forEach((w) => w.f()); };
window.__wecker = () => wecker.map((w) => w.ms);
`;

let C, an, aus;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) { an = await buendeln(eingang(true)); aus = await buendeln(eingang(false)); } }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

const wochenplan = (p) => p.evaluate(() => {
  const c = document.querySelector('[data-quelle="Wochenplan"]');
  return { zustand: c?.getAttribute("data-zustand") || null, text: c?.textContent || null, hinweis: !!document.querySelector("[data-v2-veraltet-hinweis]") };
});

describe("K-R3 — « veraltet » à la minute, sans relecture", () => {
  it("Chromium disponible", () => { expect(C.grund || null).toBeNull(); });
  it("AN : 1 Std. après la lecture « teilweise » ; 24 Std. + 1 Min. plus tard « veraltet », hinweis affiché", async () => {
    const p = await C.seite(an);
    await p.waitForSelector("[data-v2-quellen-zeit-voll]");
    await p.evaluate(() => window.__vor(60));
    await p.waitForFunction(() => /Beurteilt am 15\.12\.2026 09:30/.test(document.body.textContent));
    const vorher = await wochenplan(p);
    expect(vorher.zustand).toBe("teilweise");
    expect(vorher.hinweis).toBe(false);
    expect(await p.evaluate(() => window.__wecker())).toContain(60000);
    await p.evaluate(() => window.__vor(24 * 60 - 60 + 1));
    await p.waitForFunction(() => document.querySelector('[data-quelle="Wochenplan"]')?.getAttribute("data-zustand") === "veraltet");
    const nachher = await wochenplan(p);
    expect(nachher.text).toBe("Wochenplan: veraltet · gelesen am 15.12.2026 08:30 · abgelaufen seit 16.12.2026 08:30");
    expect(nachher.hinweis).toBe(true);
    expect(p.fehler).toEqual([]);
  }, 60000);
  it("AUS (même scène, même horloge) : le bandeau R3 d'avant ne vieillit jamais", async () => {
    const p = await C.seite(aus);
    await p.waitForSelector("[data-v2-quellen-zeit]");
    expect(await p.evaluate(() => !!document.querySelector("[data-v2-quellen-zeit-voll]"))).toBe(false);
    await p.evaluate(() => window.__vor(48 * 60));
    const w = await wochenplan(p);
    expect(w.zustand).not.toBe("veraltet");
    expect(w.text).toBe("Wochenplan: teilweise · Stand 15.12. 08:30");
    expect(p.fehler).toEqual([]);
  }, 60000);
});
