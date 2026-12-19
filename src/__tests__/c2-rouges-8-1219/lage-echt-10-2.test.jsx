// ============================================================
//  C2-ROUGES-8 (I158e, compte 2, 19.12.2026) · §10.2 (maquette du poste de direction : la Lage complète) sur VRAIES données.
//  Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par ce banc.
//  L'écran joué est celui de l'app, V2LageVoll (ansicht/lage/V2LageVoll.jsx), avec son VRAI lecteur : datenWahl →
//  v2LageFuerLeser(appStand) → echtLesen. Seul l'état de l'app est simulé (anschluss/__tests__/_echtWelt.js, inventé), déposé
//  par le vrai relais appStandMelden ; profil chefin (filtre de droits réel).
//   ① echte_daten « an » : les vraies Baustellen de la semaine, aucune de la Kopie, 0 [data-v2-kopie] ;
//   ② source manquante (relais vide) : « Einsätze nicht gelesen … », total « nicht gelesen », 0 [data-v2-kopie] (HOTFIX7 :
//      clé AN → jamais la copie) ;
//   ③ contre-épreuve : echte_daten AUS (absente, « AN », « true », vide) → la Kopie revient et le juge ROUGIT.
//  Rejoué en UTC et Europe/Berlin. Aucune personne réelle, aucun montant.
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
import { V2LageVoll } from "../../modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte } from "../../modules/v2/ansicht/lage/kopie.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { _laufLeeren } from "../../modules/v2/anschluss/echt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { ECHTE_DATEN, echtPruefen, kopieImHtml, htmlText } from "./_echt.js";

const LAGE_VOLL = "concept:v2_ecran_lage_voll_1218";
// 19.12 (I150m) : depuis 49c6f42301 (V2-SELBST), la ligne du total (V2LageVoll l.89, NULL-STATT-0 a131179421) est sous
// fix:lage_voll_c1_1219 ; AUS = l'écran d'avant, sans « nicht gelesen ». §10.2 exige donc cette clé AN (même réglage que lage-null-1218).
const LAGE_C1 = "fix:lage_voll_c1_1219";
const ECHT_ORTE = ["Nord", "Süd", "Ost", "West"];
// la Kopie se reconnaît à ses ids de verdict (data-verdikt-id), jamais portés par la semaine réelle
const KOPIE_BAUSTELLEN = kopieVerdikte().map((v) => `data-verdikt-id="${v.id}"`);
const bild = () => { const html = r(h(V2LageVoll, { daten: null, faelle: [], heute: "2026-12-16" })); return { html, text: `${htmlText(html)} ${html}`, kopie: kopieImHtml(html) }; };   // texte + balises : les ids de la Kopie sont des attributs

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:30:00Z"));
  _appStandLeeren(); _laufLeeren(); alsProfil("chefin");
  schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an", [LAGE_VOLL]: "an", [LAGE_C1]: "an" }));
});
afterEach(() => { _appStandLeeren(); _laufLeeren(); rechteLeeren(); schalterLeserSetzen(null); vi.useRealTimers(); });

describe("§10.2 — echte_daten « an » : la Lage montre la vraie semaine", () => {
  it("la copie a ses propres ids de verdict (le juge peut les reconnaître)", () => { expect(KOPIE_BAUSTELLEN.length).toBeGreaterThan(0); });
  it("le relais réel accepte l'état ; les vraies Baustellen sont à l'écran, aucune de la Kopie, 0 [data-v2-kopie]", () => {
    expect(appStandMelden(echtStand())).toBe(true);
    const b = bild();
    expect(echtPruefen(b, { zeigt: ECHT_ORTE, nie: [...KOPIE_BAUSTELLEN, "alle Daten erfunden"] })).toEqual([]);
    expect(b.text).not.toContain("Einsätze nicht gelesen");
  });
});

describe("§10.2 — source manquante : « nicht gelesen », 0 [data-v2-kopie]", () => {
  it("relais vide : « Einsätze nicht gelesen: der Wochenplan ist noch nicht geladen. », aucune Baustelle, aucune copie", () => {
    const b = bild();
    expect(echtPruefen(b, { leer: "Einsätze nicht gelesen: der Wochenplan ist noch nicht geladen.", nie: KOPIE_BAUSTELLEN })).toEqual([]);
    expect(b.html).toMatch(/data-v2l-gesamt="">nicht gelesen/);
  });
  // fusion prod → essai (SELBST 19.12) : la prod (R2, QUELLEN NULL-STATT-0) a rendu la ligne du total SANS clé — §10.2 tient désormais
  // même clé fix:lage_voll_c1_1219 AUS (l'allumage n'est plus requis pour le total).
  it(`clé ${LAGE_C1} AUS : depuis la prod R2, le total dit aussi « nicht gelesen » (data-v2l-gesamt) — plus d'allumage requis pour §10.2`, () => {
    schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an", [LAGE_VOLL]: "an" }));
    const b = bild();
    expect(b.html).toMatch(/data-v2l-gesamt="">nicht gelesen/);
    expect(b.kopie).toBe(0);
  });
});

describe("contre-épreuve — Kopie forcée (echte_daten AUS) → le juge rougit", () => {
  for (const [name, w] of [["absente", undefined], ["« AN »", "AN"], ["« true »", "true"], ["vide", ""]]) {
    it(`echte_daten ${name} : la copie revient, le juge la voit`, () => {
      schalterLeserSetzen(() => ({ [LAGE_VOLL]: "an", [LAGE_C1]: "an", ...(w === undefined ? {} : { [ECHTE_DATEN]: w }) }));
      appStandMelden(echtStand(), { an: () => true });
      const f = echtPruefen(bild(), { zeigt: ["Einsätze nicht gelesen"], nie: KOPIE_BAUSTELLEN });
      expect(f.some((x) => /valeur de la Kopie/.test(x))).toBe(true);
    });
  }
});
