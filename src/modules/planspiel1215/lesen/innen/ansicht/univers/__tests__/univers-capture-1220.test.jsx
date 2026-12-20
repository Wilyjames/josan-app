// P-INNEN-UNIVERS · 20.12.2026 — CAPTURE exigée par COORD2 : renderToStaticMarkup → page.setContent dans le chromium de Playwright
// (sans serveur vite), à 390 et 1440 de large. Vérifie à chaque passage : aucune barre de défilement horizontale, le dessin visible
// (large ou téléphone selon la largeur), les maisons cliquables à l'écran. Écrit les PNG dans docs/plan-1217/compte3/captures-innen-univers/
// seulement avec UNIVERS_CAPTURE=1. DONNÉES INVENTÉES ET NEUTRES (aucun nom, aucune donnée de paie).
import React from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { lesenInnenKraftstoff } from "../../../kraftstoff.js";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { universModell } from "../universModell.js";
import { universHuelle, UniversSeite, UNIVERS_CSS } from "../UniversAnsicht.jsx";

const ZIEL = path.resolve(__dirname, "../../../../../../../../docs/plan-1217/compte3/captures-innen-univers");
const SCHREIBEN = process.env.UNIVERS_CAPTURE === "1";
const leitstand = () => ({
  anfragen: [
    { id: "a1", maId: "m1", status: "eingereicht", fahrzeugId: "fz-1", kmBerechnet: 40, schichtInfo: { datum: "2026-12-17" }, beleg: null },
    { id: "a2", maId: "m2", status: "angenommen", schichtInfo: { datum: "2026-12-15" }, transaktion: { id: "t2" }, beleg: { status: "fehlt" } },
    { id: "a3", maId: "m1", status: "angenommen", schichtInfo: { datum: "2026-12-22" }, transaktion: { id: "t3" }, beleg: null },
    { id: "a4", maId: "m3", status: "beleg_erhalten", schichtInfo: { datum: "2026-12-10" }, transaktion: { id: "t4" }, beleg: { status: "eingereicht", betrag: 10 } },
    { id: "a5", maId: "m3", status: "angenommen", rueckzahlungStatus: "offen", transaktion: { id: "t5" }, beleg: null },
    { id: "a6", maId: "m4", status: "abgelehnt", beleg: null },
  ],
  rueckzahlungen: [{ id: "r5", anfrageId: "a5", status: "offen", betrag: 5 }],
  belegverluste: [], tankbelegPapierkorb: [{ id: "b9", deletedAt: "2026-12-16T10:00:00Z" }],
});
const q = (o = {}) => ({ leitstand: leitstand(), fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-YY 1", typ: "auto", status: "verfuegbar" }], signale: [{ code: "kraftstoff_offen", anfrageId: "a1" }], baustellen: [], mitarbeiter: [], ...o });
const lesen = (x) => lesenInnenKraftstoff(x, { profil: "kraftstoff", heute: "2026-12-18", rechte: ["fuel"] });
const PFAD = [{ titel: "Stadt", ziel: "stadt" }, { titel: "Nord" }, { titel: "Kraftstoff" }];
const p = (innen) => ({ innen, pfad: PFAD, onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel" });
const seite = (koerper) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#08121B;color:#F2F7FA;font-family:Inter,system-ui,sans-serif}.ps1215{padding:.75rem}</style></head>
<body><div class="ps1215">${koerper}</div></body></html>`;

const I = lesen(q());
const FAELLE = {
  bild: renderToStaticMarkup(React.createElement(universHuelle(InnenAnsicht, "kraftstoff"), p(I))),
  fiche: (() => { const M = universModell(I, { domaene: "kraftstoff" }); const w = { art: "objekt", item: M.gruppen.find((g) => g.art === "beleg").objekte[0] };
    return `<style>${UNIVERS_CSS}</style>${renderToStaticMarkup(<UniversSeite modell={M} innen={I} pfad={PFAD} onZiel={() => {}} onZurueck={() => {}} thema="dunkel" wahl={w} onWahl={() => {}} zurListe={() => {}} ficheZu={() => {}} />)}`; })(),
  leer: renderToStaticMarkup(React.createElement(universHuelle(InnenAnsicht, "kraftstoff"), p(lesen(q({ leitstand: { anfragen: [], rueckzahlungen: [], belegverluste: [], tankbelegPapierkorb: [] }, signale: [] }))))),
  liste: renderToStaticMarkup(React.createElement(universHuelle(InnenAnsicht, "kraftstoff", { start: "liste" }), p(I))),
};

let browser = null;
beforeAll(async () => { const { chromium } = await import("playwright"); browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("capture du Kraftstoff dessiné (390 et 1440)", () => {
  for (const breite of [390, 1440]) {
    for (const [fall, html] of Object.entries(FAELLE)) {
      it(`${fall} · ${breite}`, async () => {
        const page = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 }, deviceScaleFactor: 1 });
        await page.setContent(seite(html), { waitUntil: "load" });
        const m = await page.evaluate(() => {
          const sichtbar = [...document.querySelectorAll(".pu-bild svg")].filter((s) => getComputedStyle(s).display !== "none").map((s) => s.getAttribute("class"));
          const knoepfe = [...document.querySelectorAll(".pu-bild svg")].filter((s) => getComputedStyle(s).display !== "none").flatMap((s) => [...s.querySelectorAll('[role="button"]')]).map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0).length;
          return { ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth, sichtbar, knoepfe };
        });
        expect(m.ueber).toBeLessThanOrEqual(0);
        if (fall !== "liste") expect(m.sichtbar).toEqual([breite < 768 ? "pu-breit pu-schmal".split(" ")[1] : "pu-breit"]);
        else expect(m.sichtbar).toEqual([]);
        if (fall === "bild" || fall === "fiche") expect(m.knoepfe).toBe(I.objekte.length + I.signale.filter((s) => s.anzahl > 0).length + I.ablaeufe.filter((a) => a.laufend > 0).length);
        if (SCHREIBEN) await page.screenshot({ path: path.join(ZIEL, `kraftstoff-${fall}-${breite}.png`), fullPage: true });
        await page.close();
      }, 60000);
    }
  }
});
