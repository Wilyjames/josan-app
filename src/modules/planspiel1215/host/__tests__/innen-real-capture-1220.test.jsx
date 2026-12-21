// K-INNEN-REAL · 20.12.2026 (ordre n°136) — CAPTURES téléphone 390 px, avant (clé fix:innen_real_1220 AUS = rendu de 3c602da826, prouvé
// à l'octet par innen-real-1220.test.jsx) / après (AN), univers + nur Bild AN comme en prod. renderToStaticMarkup → page.setContent
// (chromium de Playwright, sans vite, jamais le site). Données INVENTÉES (innen-real-1220.test.jsx), sans nom ni paie.
// À chaque passage : aucun défilement horizontal ; AN : ni « Gibt / Bekommt / Meldet » ni « im Austausch ».
// PNG écrits dans docs/plan-1217/compte3/captures-innen-real-1220/ seulement avec INNEN_REAL_CAPTURE=1.
import React from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { ansichtFuer } from "../innenAnsichten.js";
import { PROFIL_INNEN } from "../../lesen/innen/profil/index.js";
import { lesenInnenKraftstoff as domaeneKraftstoff } from "../../lesen/innen/kraftstoff.js";
import { innenReal1220 } from "../innenReal1220.js";
import { universModell } from "../../lesen/innen/ansicht/univers/universModell.js";
import { UniversSeite, UNIVERS_CSS } from "../../lesen/innen/ansicht/univers/UniversAnsicht.jsx";
import { ALLE } from "../../lesen/innen/ansicht/univers/__tests__/_nurBildFaelle.js";

const ZIEL = path.resolve(__dirname, "../../../../../docs/plan-1217/compte3/captures-innen-real-1220");
const SCHREIBEN = process.env.INNEN_REAL_CAPTURE === "1";
const HEUTE = "2026-12-18";
const BASIS = { "concept:planspiel_innen_univers_1220": "an", "fix:planspiel_innen_nur_bild_1220": "an" };
const MIT_REAL = { ...BASIS, "fix:innen_real_1220": "an" };
const seite = (koerper) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;background:#08121B;color:#F2F7FA;font-family:Inter,system-ui,sans-serif}.ps1215{padding:.75rem}</style></head>
<body><div class="ps1215">${koerper}</div></body></html>`;
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null });

const kette = (id, modell, schritte, lage) => ({ kette: { id, kontext: { folge: { modell, schritte } } }, lage });
const Q = { dossiers: { ketten: [kette("k1", { id: "kraftstoff_ablauf_ma_anfrage", name: "Tankanfrage prüfen" }, [{ nr: 1, profil: "kraftstoff" }, { nr: 2, profil: "einsatzleiter" }],
  [{ nr: 1, titel: "Anfrage entscheiden", stand: "offen", aufgabe: { deadline: "2026-12-17" } }])] }, schalter: {},
ansichtenVon: (p) => (p === "kraftstoff" ? ["fuel"] : p === "einsatzleiter" ? ["plan", "lage"] : []) };
const LEITSTAND = {
  anfragen: [
    { id: "a1", maId: "m1", status: "eingereicht", schichtInfo: { datum: "2026-12-17" } },
    { id: "a2", maId: "m2", status: "eingereicht", schichtInfo: { datum: "2026-12-18" } },
    { id: "a3", maId: "m1", status: "angenommen", schichtInfo: { datum: "2026-12-15" } },
    { id: "a4", maId: "m3", status: "ausgezahlt", schichtInfo: { datum: "2026-12-16" } },
    { id: "a5", maId: "m2", status: "abgeschlossen", schichtInfo: { datum: "2026-12-14" }, beleg: { status: "geprueft" } },
    { id: "a6", maId: "m3", status: "abgelehnt", schichtInfo: { datum: "2026-12-16" } },
  ],
  rueckzahlungen: [], belegverluste: [{ anfrageId: "a4" }], tankbelegPapierkorb: [{ id: "pk1", deletedAt: "2026-12-16T10:00:00Z" }],
};
const FAHRZEUGE = [
  { id: "fz1", kennzeichen: "XX-KS 1", typ: "auto", status: "verfuegbar", tuevBis: "2027-06-01" },
  { id: "fz2", kennzeichen: "XX-KS 2", typ: "bus", status: "verfuegbar", tuevBis: "2026-11-30" },
];
const lesen = { leitstand: () => LEITSTAND, fahrzeuge: () => FAHRZEUGE, leser: () => domaeneKraftstoff };

let browser = null;
beforeAll(async () => { const { chromium } = await import("playwright"); browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });
afterEach(() => schalterLeserSetzen(null));

async function modellVon(ziel, karte) {
  schalterLeserSetzen(() => karte);
  const M = PROFIL_INNEN[ziel](Q, { profil: "chefin", heute: HEUTE, rechte: null });
  return innenReal1220("profil", ziel, M, {}, { profil: "chefin", rechte: ["fuel"], heute: HEUTE, lesen });
}
async function ansicht(ziel, titel, karte) {
  const M = await modellVon(ziel, karte);
  schalterLeserSetzen(() => karte);
  const A = await ansichtFuer("profil");
  return renderToStaticMarkup(<A {...props(M, titel)} />);
}

const FAELLE = [
  { name: "kraftstoff-vorher-aus", an: false, html: () => ansicht("kraftstoff", "Kraftstoff", BASIS) },
  { name: "kraftstoff-nachher-an", an: true, html: () => ansicht("kraftstoff", "Kraftstoff", MIT_REAL) },
  { name: "einsatzleitung-vorher-aus", an: false, html: () => ansicht("einsatzleiter", "Einsatzleitung", BASIS) },
  { name: "einsatzleitung-nachher-an", an: true, html: () => ansicht("einsatzleiter", "Einsatzleitung", MIT_REAL) },
  { name: "kraftstoff-nachher-an-fiche-fahrzeug", an: true, html: async () => {
    const I = await modellVon("kraftstoff", MIT_REAL);
    const M = universModell(I, { domaene: "profil", alle: true });
    const item = M.gruppen.find((g) => g.art === "fahrzeug").objekte.find((h) => h.id === "fahrzeug:fz2");
    return `<div class="pu-huelle" data-nur-bild=""><style>${UNIVERS_CSS}</style>${renderToStaticMarkup(<UniversSeite modell={M} {...props(I, "Kraftstoff")} nurBild wahl={{ art: "objekt", item }} onWahl={() => {}} ficheZu={() => {}} />)}</div>`;
  } },
];

// n°137 : chaque intérieur de DOMAINE dessiné (cas inventés des bancs univers), avant (AUS) / après (AN)
async function domaene(F, karte) {
  schalterLeserSetzen(() => karte);
  const I = await innenReal1220(F.domaene, null, F.lesen(F.voll()), {}, { heute: HEUTE });
  schalterLeserSetzen(() => karte);
  const A = await ansichtFuer(F.domaene);
  return renderToStaticMarkup(<A {...props(I, F.titel)} />);
}
for (const F of ALLE) {
  if (F.domaene === "profil") continue;   // profil : cas ci-dessus (Kraftstoff, Einsatzleitung)
  FAELLE.push({ name: `domaene-${F.domaene}-vorher-aus`, an: false, html: () => domaene(F, BASIS) });
  FAELLE.push({ name: `domaene-${F.domaene}-nachher-an`, an: true, html: () => domaene(F, MIT_REAL) });
}

describe("captures 390 px", () => {
  for (const C of FAELLE) {
    it(C.name, async () => {
      const html = await C.html();
      if (C.an) for (const w of ["Gibt", "Bekommt", "Meldet", "im Austausch"]) expect(html).not.toContain(w);
      else expect(html).not.toContain("Zusammenarbeit laut Ablauf");
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
      await page.setContent(seite(html), { waitUntil: "load" });
      const ueber = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(ueber).toBeLessThanOrEqual(0);
      if (SCHREIBEN) await page.screenshot({ path: path.join(ZIEL, `${C.name}-390.png`), fullPage: true });
      await page.close();
    }, 60000);
  }
});
