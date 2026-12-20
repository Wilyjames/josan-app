// P-INNEN-UNIVERS · 20.12.2026 — CAPTURE exigée par COORD2 : renderToStaticMarkup → page.setContent dans le chromium de Playwright
// (sans serveur vite), à 390 et 1440 de large. Vérifie à chaque passage : aucune barre de défilement horizontale, le dessin visible
// (large ou téléphone selon la largeur), les maisons cliquables à l'écran. Écrit les PNG dans docs/plan-1217/compte3/captures-innen-univers/
// seulement avec UNIVERS_CAPTURE=1. DONNÉES INVENTÉES ET NEUTRES (aucun nom, aucune donnée de paie).
import React from "react";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { lesenInnenKraftstoff } from "../../../kraftstoff.js";
import { lesenInnenBaustelle } from "../../../baustelle.js";
import BaustelleAnsicht from "../../baustelle.jsx";
import InnenAnsicht from "../../InnenAnsicht.jsx";
import { lesenInnenMitarbeiter } from "../../../mitarbeiter.js";
import MitarbeiterAnsicht from "../../mitarbeiter.jsx";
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

// MITARBEITER (P-INNEN-UNIVERS-MA) : données inventées et neutres, aucun nom réel, aucune donnée de paie
const maQ = () => ({
  mitarbeiter: [{ id: "m1", name: "Testperson Eins" }, { id: "m2", name: "Testperson Zwei" }],
  schichten: [{ ma: "m1", datum: "2026-12-16", baustelle: "b1", baustelleName: "Teststelle" }],
  antraege: [{ ma: "m1", art: "material", status: "offen", datum: "2026-12-15" }, { ma: "m1", art: "schichttausch", status: "genehmigt", datum: "2026-12-17" }, { ma: "m2", art: "kleidung", status: "offen", datum: "2026-12-16" }],
  tankanfragen: [{ ma: "m1", datum: "2026-12-16", status: "eingereicht" }, { ma: "m2", datum: "2026-12-17", status: "angenommen" }],
  tagesberichte: [], ln: [], unterkunft: [], fahrgemeinschaft: [], nachrichten: [], dossiers: { ketten: [] },
});
const MA = lesenInnenMitarbeiter(maQ(), { profil: "chefin", heute: "2026-12-18", rechte: null });
const PFAD_MA = [{ titel: "Stadt", ziel: "stadt" }, { titel: "Mitarbeiter" }];
const pMa = (innen) => ({ innen, pfad: PFAD_MA, onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel" });
const MA_FAELLE = {
  bild: renderToStaticMarkup(React.createElement(universHuelle(MitarbeiterAnsicht, "mitarbeiter"), pMa(MA))),
  liste: renderToStaticMarkup(React.createElement(universHuelle(MitarbeiterAnsicht, "mitarbeiter", { start: "liste" }), pMa(MA))),
};
describe("capture du Mitarbeiter dessiné (390 et 1440)", () => {
  for (const breite of [390, 1440]) {
    for (const [fall, html] of Object.entries(MA_FAELLE)) {
      it(`mitarbeiter ${fall} · ${breite}`, async () => {
        const page = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 }, deviceScaleFactor: 1 });
        await page.setContent(seite(html), { waitUntil: "load" });
        const m = await page.evaluate(() => {
          const sv = [...document.querySelectorAll(".pu-bild svg")].filter((s) => getComputedStyle(s).display !== "none");
          const knoepfe = sv.flatMap((s) => [...s.querySelectorAll('[role="button"]')]).map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0).length;
          return { ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth, sichtbar: sv.map((s) => s.getAttribute("class")), knoepfe };
        });
        expect(m.ueber).toBeLessThanOrEqual(0);
        if (fall === "bild") { expect(m.sichtbar).toEqual([breite < 768 ? "pu-schmal" : "pu-breit"]); expect(m.knoepfe).toBe(5); }
        else expect(m.sichtbar).toEqual([]);
        if (SCHREIBEN) await page.screenshot({ path: path.join(ZIEL, `mitarbeiter-${fall}-${breite}.png`), fullPage: true });
        await page.close();
      }, 60000);
    }
  }
});

// P-INNEN-UNIVERS-BAU : Baustelle (données inventées et neutres, aucun nom réel)
const bq = () => ({
  baustellen: [{ id: "b1", name: "Baustelle Muster A", adresse: "Teststraße 1" }], mitarbeiter: [{ id: "m1", name: "Person Eins" }, { id: "m2", name: "Person Zwei" }],
  schichten: [
    { baustelle: "b1", datum: "2026-12-14", von: "07:00", bis: "15:00", kasten: 1, ma: "m1" }, { baustelle: "b1", datum: "2026-12-15", von: "06:00", bis: "14:30", kasten: 1, ma: "m1" },
    { baustelle: "b1", datum: "2026-12-15", kasten: 1, ma: "m2", abwesend: true }, { baustelle: "b1", datum: "2026-12-16", von: "07:00", bis: "15:00", kasten: 2, ma: "" },
    { baustelle: "b1", datum: "2026-12-17", von: "07:00", bis: "15:00", kasten: 1, ma: "m1" }, { baustelle: "b1", datum: "2026-12-18", von: "07:00", bis: "15:00", kasten: 1, ma: "m2" },
  ],
  material: [], lager: [], fahrzeuge: [], unterkunft: [{ ma: "m1", baustelle: "b1", von: "2026-12-13", bis: "2026-12-19" }],
  tagesberichte: [{ baustelle: "b1", datum: "2026-12-15", status: "eingereicht" }, { baustelle: "b1", datum: "2026-12-16", status: "offen" }],
  ln: [{ baustelle: "b1", datum: "2026-12-16", status: "geprueft" }, { baustelle: "b1", datum: "2026-12-17", status: "offen" }],
  signale: [{ baustelle: "b1", id: "ln_fehlt", name: "Leistungsnachweis fehlt", datum: "2026-12-17" }], dossiers: { ketten: [] },
});
const BI = lesenInnenBaustelle(bq(), { profil: "chefin", heute: "2026-12-18", ziel: "b1" });
const BPFAD = [{ titel: "Stadt", ziel: "stadt" }, { titel: "Nord" }, { titel: "Baustelle" }];
const bp = { innen: BI, pfad: BPFAD, onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel" };
const BFAELLE = {
  bild: renderToStaticMarkup(React.createElement(universHuelle(BaustelleAnsicht, "baustelle"), bp)),
  liste: renderToStaticMarkup(React.createElement(universHuelle(BaustelleAnsicht, "baustelle", { start: "liste" }), bp)),
};
describe("capture de la Baustelle dessinée (390 et 1440)", () => {
  for (const breite of [390, 1440]) {
    for (const [fall, html] of Object.entries(BFAELLE)) {
      it(`baustelle ${fall} · ${breite}`, async () => {
        const page = await browser.newPage({ viewport: { width: breite, height: breite === 390 ? 844 : 900 }, deviceScaleFactor: 1 });
        await page.setContent(seite(html), { waitUntil: "load" });
        const m = await page.evaluate(() => {
          const sv = [...document.querySelectorAll(".pu-bild svg")].filter((s) => getComputedStyle(s).display !== "none");
          return { ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth, sichtbar: sv.map((s) => s.getAttribute("class")),
            knoepfe: sv.flatMap((s) => [...s.querySelectorAll('[role="button"]')]).map((b) => b.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0).length };
        });
        expect(m.ueber).toBeLessThanOrEqual(0);
        if (fall === "bild") {
          expect(m.sichtbar).toEqual([breite < 768 ? "pu-schmal" : "pu-breit"]);
          expect(m.knoepfe).toBe(BI.objekte.schichten.length + BI.objekte.unterkunft.length + BI.objekte.tagesberichte.length + BI.objekte.ln.length + BI.signale.filter((x) => x.anzahl > 0).length + BI.ablaeufe.filter((a) => a.laufend > 0).length);
        } else expect(m.sichtbar).toEqual([]);
        if (SCHREIBEN) await page.screenshot({ path: path.join(ZIEL, `baustelle-${fall}-${breite}.png`), fullPage: true });
        await page.close();
      }, 60000);
    }
  }
});
