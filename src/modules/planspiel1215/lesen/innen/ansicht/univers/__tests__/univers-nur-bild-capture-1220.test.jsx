// P-INNEN-NUR-BILD · 20.12.2026 — CAPTURES clé fix:planspiel_innen_nur_bild_1220 AN (et univers AN) : renderToStaticMarkup →
// page.setContent (chromium de Playwright, sans vite), à 390 et 1440. Kraftstoff, Mitarbeiter, Signale (dessin, puis le panneau
// « +105 weitere » de son quartier Signalarten), Projekte (sans dessin en prod : clé projekte AUS → sa page d'hier), et la fiche d'une
// maison ouverte (Kraftstoff). À chaque passage : aucun défilement horizontal, aucun onglet, le bon dessin visible.
// PNG écrits dans docs/plan-1217/compte3/captures-innen-nur-bild/ seulement avec NUR_BILD_CAPTURE=1. Données neutres, sans nom ni paie.
import React from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { universModell } from "../universModell.js";
import { UniversSeite, UNIVERS_CSS } from "../UniversAnsicht.jsx";
import { ALLE, PROJEKTE, SIGNALE_VIELE } from "./_nurBildFaelle.js";

const ZIEL = path.resolve(__dirname, "../../../../../../../../docs/plan-1217/compte3/captures-innen-nur-bild");
const SCHREIBEN = process.env.NUR_BILD_CAPTURE === "1";
const AN = { "concept:planspiel_innen_univers_1220": "an", "fix:planspiel_innen_nur_bild_1220": "an" };
const seite = (koerper) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#08121B;color:#F2F7FA;font-family:Inter,system-ui,sans-serif}.ps1215{padding:.75rem}</style></head>
<body><div class="ps1215">${koerper}</div></body></html>`;
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });
const huelle = (inhalt) => `<div class="pu-huelle" data-nur-bild=""><style>${UNIVERS_CSS}</style>${inhalt}</div>`;
const fall = (d) => ALLE.find((f) => f.domaene === d);

let browser = null;
beforeAll(async () => { const { chromium } = await import("playwright"); browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });
afterEach(() => schalterLeserSetzen(null));

async function ansicht(F, karte = AN) {
  schalterLeserSetzen(() => karte);
  const A = await ansichtFuer(F.domaene);
  return renderToStaticMarkup(<A {...props(F.lesen(F.voll()), F.titel)} />);
}

const FAELLE = [
  { name: "kraftstoff", bild: true, html: () => ansicht(fall("kraftstoff")) },
  { name: "mitarbeiter", bild: true, html: () => ansicht(fall("mitarbeiter")) },
  { name: "signale", bild: true, html: () => ansicht(SIGNALE_VIELE) },
  { name: "signale-panneau-weitere", panel: true, html: async () => {
    const I = SIGNALE_VIELE.lesen(SIGNALE_VIELE.voll());
    const M = universModell(I, { domaene: "signale", alle: true });
    return huelle(renderToStaticMarkup(<UniversSeite modell={M} {...props(I, "Signale")} nurBild quartier={{ schluessel: "objekte:signaltyp", seite: 0 }} onWahl={() => {}} />));
  } },
  { name: "projekte-ohne-bild", bild: false, html: () => ansicht(PROJEKTE) },
  { name: "kraftstoff-fiche", bild: true, fiche: true, html: async () => {
    const F = fall("kraftstoff"); const I = F.lesen(F.voll());
    const M = universModell(I, { domaene: "kraftstoff", alle: true });
    return huelle(renderToStaticMarkup(<UniversSeite modell={M} {...props(I, "Kraftstoff")} nurBild wahl={{ art: "objekt", item: M.gruppen[0].objekte[0] }} onWahl={() => {}} ficheZu={() => {}} />));
  } },
];

for (const C of FAELLE) {
  describe(`capture ${C.name}`, () => {
    for (const breite of [390, 1440]) {
      it(`${C.name} · ${breite}`, async () => {
        const html = await C.html();
        expect(html.includes('class="pu-reiter"')).toBe(false);   // aucun onglet Bild | Liste (la page d'hier sans dessin garde les siens)
        expect(html.includes("In der Liste")).toBe(false);
        if (C.bild || C.panel) expect(html.includes("€")).toBe(false);   // le dessin : aucun montant (la page d'hier de Projekte, non touchée, cite « €/h Verkauf » d'un pas de catalogue)
        const page = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 }, deviceScaleFactor: 1 });
        await page.setContent(seite(html), { waitUntil: "load" });
        const m = await page.evaluate(() => ({
          ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          sichtbar: [...document.querySelectorAll(".pu-bild svg")].filter((s) => getComputedStyle(s).display !== "none").map((s) => s.getAttribute("class")),
          fiche: !!document.querySelector(".pu-fiche .pi-karte"),
        }));
        expect(m.ueber).toBeLessThanOrEqual(0);
        if (C.panel) expect(m.sichtbar).toEqual(["pu-quartier-bild"]);
        else if (C.bild) expect(m.sichtbar).toEqual([breite < 768 ? "pu-schmal" : "pu-breit"]);
        else expect(m.sichtbar).toEqual([]);
        expect(m.fiche).toBe(!!C.fiche);
        if (SCHREIBEN) await page.screenshot({ path: path.join(ZIEL, `${C.name}-${breite}.png`), fullPage: true });
        await page.close();
      }, 60000);
    }
  });
}
