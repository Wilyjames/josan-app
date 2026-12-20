// P-INNEN-UNIVERS-2 · 20.12.2026 — CAPTURES des 15 autres domaines : renderToStaticMarkup → page.setContent (chromium de Playwright, sans
// serveur vite), Bild et Liste, à 390 et 1440. À chaque passage : aucun défilement horizontal, le bon dessin visible, autant de maisons
// à l'écran que de maisons dessinées. PNG écrits dans docs/plan-1217/compte3/captures-innen-univers/ seulement avec UNIVERS_CAPTURE=1.
// Données : _faelle2.js (inventées, neutres, aucun nom, aucune paie).
import React from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { universModell } from "../universModell.js";
import { quartiere } from "../UniversBild.jsx";
import { universHuelle } from "../UniversAnsicht.jsx";
import { FAELLE } from "./_faelle2.js";

const ZIEL = path.resolve(__dirname, "../../../../../../../../docs/plan-1217/compte3/captures-innen-univers");
const SCHREIBEN = process.env.UNIVERS_CAPTURE === "1";
const seite = (koerper) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#08121B;color:#F2F7FA;font-family:Inter,system-ui,sans-serif}.ps1215{padding:.75rem}</style></head>
<body><div class="ps1215">${koerper}</div></body></html>`;

let browser = null;
beforeAll(async () => { const { chromium } = await import("playwright"); browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

for (const F of FAELLE) {
  const I = F.lesen(F.voll());
  const p = { innen: I, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Nord" }, { titel: F.titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel" };
  const haeuser = quartiere(universModell(I, { domaene: F.domaene })).reduce((s, q) => s + q.haeuser.length + (q.mehr > 0 ? 1 : 0), 0);
  const fall = {
    bild: renderToStaticMarkup(React.createElement(universHuelle(F.Ansicht || InnenAnsicht, F.domaene), p)),
    liste: renderToStaticMarkup(React.createElement(universHuelle(F.Ansicht || InnenAnsicht, F.domaene, { start: "liste" }), p)),
  };
  describe(`capture ${F.titel} (390 et 1440)`, () => {
    for (const breite of [390, 1440]) {
      for (const [art, html] of Object.entries(fall)) {
        it(`${F.domaene} ${art} · ${breite}`, async () => {
          const page = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 }, deviceScaleFactor: 1 });
          await page.setContent(seite(html), { waitUntil: "load" });
          const m = await page.evaluate(() => {
            const sv = [...document.querySelectorAll(".pu-bild svg")].filter((s) => getComputedStyle(s).display !== "none");
            return { ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth, sichtbar: sv.map((s) => s.getAttribute("class")),
              knoepfe: sv.flatMap((s) => [...s.querySelectorAll('[role="button"]')]).map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0).length };
          });
          expect(m.ueber).toBeLessThanOrEqual(0);
          if (art === "bild") { expect(m.sichtbar).toEqual([breite < 768 ? "pu-schmal" : "pu-breit"]); expect(m.knoepfe).toBe(haeuser); }
          else expect(m.sichtbar).toEqual([]);
          if (SCHREIBEN) await page.screenshot({ path: path.join(ZIEL, `${F.domaene}-${art}-${breite}.png`), fullPage: true });
          await page.close();
        }, 60000);
      }
    }
  });
}
