// ============================================================
//  C2-ECHT-ROUGES (I158f, compte 2) · §10.6 l.814 « même objectif côte à côte » (Gleiches Ziel, vier
//  Blickwinkel) sur VRAIES données. Clé concept:v2_echte_daten_1217 = "an" (chaîne) + concept:v2_ecran_steuerung_1218 +
//  concept:v2_ziel_echt_1218. L'écran joué est celui de l'app, V2Steuerung (ansicht/zwilling/V2Zwilling.jsx), avec son VRAI
//  lecteur : useZielEcht → echtesZiel(appStand) (anschluss/zielEcht.js). État de l'app simulé (_echtWelt.js, inventé),
//  déposé par le vrai relais appStandMelden ; profil einsatzleiter.
//  ROUGE sur 2357025d7f (HOTFIX7 2f742e3f78 : ZielVier null dès que echte_daten est AN, version réelle comprise) ; VERT sur
//  3d0981f0ad depuis 7b38b5827d (V2-TERRAIN : « kopieGesperrt() && !zielEchtAn() », « Kopie » → « angenommen »).
//   ① echte_daten « an » : le bloc réel (data-v2-ziel-echt), Angestrebt en Std., « Bei Störung · die Person mit den meisten
//      Std. », aucune trace de l'exercice (erfunden, Kopie, Baustellen A/B/C), 0 [data-v2-kopie] ;
//   ② source manquante : « nicht gelesen », aucun chiffre ;
//   ③ contre-épreuve : echte_daten AUS → l'exercice revient, le juge ROUGIT.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2Steuerung } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { ECHTE_DATEN, echtPruefen, kopieImHtml, htmlText } from "./_echt.js";

const ECRAN = { "concept:v2_ecran_steuerung_1218": "an", "concept:v2_ziel_echt_1218": "an" };
const KOPIE = ["Übung auf erfundenen Daten", "A, B und C vollständig besetzen", "S1 fällt aus", "48 Std."];
const block = () => { const html = r(h(V2Steuerung, { tabs: [] })); const i = html.indexOf('data-anker="v2.steuerung.ziel"'); const b = i < 0 ? "" : html.slice(i); return { html: b, text: htmlText(b), kopie: kopieImHtml(html) }; };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-15T09:30:00Z"));
  _appStandLeeren(); _laufLeeren(); alsProfil("einsatzleiter");
  schalterLeserSetzen(() => ({ ...ECRAN, [ECHTE_DATEN]: "an" }));
});
afterEach(() => { _appStandLeeren(); _laufLeeren(); rechteLeeren(); schalterLeserSetzen(null); vi.useRealTimers(); });

describe("§10.6 — echte_daten « an » : quatre angles sur le plan réel", () => {
  it("écran monté non vide : le bloc « Gleiches Ziel, vier Blickwinkel » est là, en version réelle", () => {
    expect(appStandMelden(echtStand())).toBe(true);
    const b = block();
    expect(b.text).toContain("Gleiches Ziel, vier Blickwinkel");
    expect(b.html).toContain("data-v2-ziel-echt");
  });
  it("valeurs réelles, aucune trace de l'exercice, 0 [data-v2-kopie], aucun nom", () => {
    appStandMelden(echtStand());
    const b = block();
    expect(echtPruefen(b, { zeigt: ["Angestrebt", "Bei Störung · die Person mit den meisten Std. fällt aus", "Beste vergleichbare Woche"], nie: KOPIE })).toEqual([]);
    expect(b.text).not.toMatch(/erfunden|Kopie|Baustellen? [ABC]\b|Person MA-0\d/);
  });
});

describe("§10.6 — source manquante : « nicht gelesen », aucun chiffre", () => {
  it("relais vide : le bloc réel dit « nicht gelesen », aucune valeur de l'exercice", () => {
    const b = block();
    expect(echtPruefen(b, { leer: "nicht gelesen", nie: KOPIE })).toEqual([]);
    expect(b.html).toContain("data-v2-ziel-echt");
    expect(b.text).not.toMatch(/\d+ Std\./);
  });
});

describe("contre-épreuve — Kopie forcée (echte_daten AUS) → le juge rougit", () => {
  for (const [name, w] of [["absente", undefined], ["« AN »", "AN"], ["vide", ""]]) {
    it(`echte_daten ${name} : l'exercice revient`, () => {
      schalterLeserSetzen(() => ({ ...ECRAN, ...(w === undefined ? {} : { [ECHTE_DATEN]: w }) }));
      appStandMelden(echtStand(), { an: () => true });
      const f = echtPruefen(block(), { zeigt: ["Bei Störung · die Person mit den meisten Std. fällt aus"], nie: KOPIE });
      expect(f.some((x) => /valeur de la Kopie/.test(x))).toBe(true);
    });
  }
});
