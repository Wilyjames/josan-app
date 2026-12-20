// ============================================================
//  PLANSPIEL-2 · 19.12 — KRUMEL (relevé CSS de PLANSPIEL, planspiel:ablauf_innen_1218, 390) : le fil d'Ariane était tronqué en
//  ellipse (règle du registre §B : 0 texte tronqué) et la flèche « → » d'un bouton « weiter » débordait de 7 px.
//  Rendu réel (renderToStaticMarkup, style inclus), mesuré dans Chromium à 360 / 390 / 1280, clair et sombre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import K from "../../../ablaeufeKatalog1217.gen.json";
import AblaufAnsicht from "../AblaufAnsicht.jsx";
import { lesenInnenAblauf } from "../../ablauf.js";
import { quellen, HEUTE } from "./_zentrale-demo.js";

const ALLE = Object.assign([], { includes: () => true });
const LANG = "Tankbeleg prüfen und an die Buchhaltung weitergeben (Leitstand, Wochenabschluss mit Rückfrage)";
let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 120000);
afterAll(async () => { if (browser) await browser.close(); });

/** Un Ablauf avec une suite (« weiter »), le plus long titre de suite possible. */
function modell() {
  const q = quellen();
  for (const a of K.ablaeufe || []) {
    const r = lesenInnenAblauf(q, { profil: "chefin", heute: HEUTE, rechte: ALLE, ziel: a.id });
    if (!r || r.verweigert) continue;
    if (Array.isArray(r.weiter) && r.weiter.length) return { r, id: a.id };
  }
  return null;
}

describe("KRUMEL 1219 · fil d'Ariane et « weiter » à l'écran", () => {
  it("aucun texte tronqué dans le fil, aucune flèche hors de son bouton (360/390/1280, clair/sombre)", async () => {
    const m = modell();
    expect(m).not.toBeNull();
    const innen = { ...m.r, titel: LANG, weiter: m.r.weiter.map((w) => ({ ...w, titel: `${LANG} Netzsteuerungsverantwortlichkeitsübergabe` })) };
    const pfad = [{ titel: "Stadt", ziel: "stadt" }, { titel: "Kraftstoff-Leitstand und Wochenprüfung der Belege", ziel: "x" }, { titel: LANG }];
    const schlecht = [];
    for (const breite of [360, 390, 1280]) for (const thema of ["hell", "dunkel"]) {
      const html = renderToStaticMarkup(h(AblaufAnsicht, { innen, pfad, thema, onZiel: () => {}, onAblauf: () => {}, onKw: () => {} }));
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.setContent(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0">${html}</body></html>`);
      const r = await page.evaluate(() => {
        const out = [];
        for (const k of document.querySelectorAll(".pi-krumel")) { const s = getComputedStyle(k); if (k.scrollWidth > k.clientWidth + 1 || s.textOverflow === "ellipsis") out.push(`krumel « ${k.textContent.slice(0, 30)} » ${k.scrollWidth}/${k.clientWidth} ${s.textOverflow}`); }
        for (const b of document.querySelectorAll(".pi-zeile .pi-knopf")) { const br = b.getBoundingClientRect(); for (const sp of b.querySelectorAll("span[aria-hidden]")) { const r = sp.getBoundingClientRect(); if (r.right > br.right + 0.5 || r.left < br.left - 0.5) out.push(`flèche hors du bouton « ${b.textContent.slice(0, 30)} » ${Math.round(r.right - br.right)}`); } if (br.right > document.documentElement.clientWidth + 0.5) out.push(`bouton hors écran ${Math.round(br.right)}`); }
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push(`défilement horizontal ${document.documentElement.scrollWidth}`);
        return { out, krumel: document.querySelectorAll(".pi-krumel").length, weiter: document.querySelectorAll(".pi-zeile .pi-knopf span[aria-hidden]").length };
      });
      expect(r.krumel, `${breite} ${thema}`).toBeGreaterThanOrEqual(3);
      expect(r.weiter, `${breite} ${thema}`).toBeGreaterThanOrEqual(1);
      for (const x of r.out) schlecht.push(`${breite} ${thema} ${x}`);
      await page.close();
    }
    expect(schlecht).toEqual([]);
  }, 300000);
});
