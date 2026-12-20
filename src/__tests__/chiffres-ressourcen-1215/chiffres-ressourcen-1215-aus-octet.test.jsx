// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_ressourcen_1215 : clé AUS = l'app d'aujourd'hui, À L'OCTET.
//  Toutes les sorties touchées (Kraftstoff je KW, Deckung je KW rendue, Zwilling Kraftstoff / Unterkunft / Material /
//  Fuhrpark / Projekte / LN / Wirtschaft / Defizit), sur le monde inventé, avec la carte de la prod (clé absente) et
//  ses deux autres formes AUS (« aus », « ja »). Le relevé `fixtures/aus-cea39e9d30.json` a été écrit par CE fichier
//  exécuté sur la prod cea39e9d30 (RES_DUMP=<fichier>) ; ici on exige l'égalité octet pour octet. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";
import * as W from "./welt.js";

const O2 = await import("../../modules/zwillingRegler/q3/vorausO2.js");
const { default: VorausblickPremium } = await import("../../modules/zwillingRegler/premium/VorausblickPremium.jsx");
const { kraftstoffBefund } = await import("../../modules/zwillingRegler/verhalten/kraftstoffZwilling.js");
const { unterkunftBefund } = await import("../../modules/zwillingRegler/verhalten/unterkunftZwilling.js");
const { materialBefund } = await import("../../modules/zwillingRegler/verhalten/materialZwilling.js");
const { fuhrparkBefund } = await import("../../modules/zwillingRegler/verhalten/fuhrparkZwilling.js");
const { projekteBefund } = await import("../../modules/zwillingRegler/verhalten/projekteZwilling.js");
const { lnBefund } = await import("../../modules/zwillingRegler/verhalten/lnZwilling.js");
const { wirtschaftBefund, defizitBefund } = await import("../../modules/zwillingRegler/verhalten/geldZwilling.js");

const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const KEY = "hotfix:chiffres_ressourcen_1215";
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const J = (x) => JSON.stringify(x);

export function releve() {
  const out = {};
  out.kwOhne = J(O2.kraftstoffKachel(W.KW_OHNE));
  out.kwTeil = J(O2.kraftstoffKachel(W.KW_TEIL));
  out.vorausblick = renderToStaticMarkup(createElement(VorausblickPremium, { d: W.VORAUS }));
  for (const lx of [null, 3, 0]) out[`kraftstoff-${lx}`] = J(kraftstoffBefund({ anfragen: W.ANFRAGEN, wochen: [], schwelleProzent: 10, zuLexoffice: () => 1, fahrzeugVerbrauch: [], lexofficeZahl: lx }));
  out.unterkunft = J(unterkunftBefund({ unterkuenfte: W.HAEUSER, schichten: [], heute: W.HEUTE }));
  out.unterkunftLeer = J(unterkunftBefund({ unterkuenfte: [], schichten: [], heute: W.HEUTE }));
  out.material = J(materialBefund({ inventar: W.INVENTAR, bewegungen: [], schichten: [], rueckgaben: [], heute: W.HEUTE }));
  out.materialRueck = J(materialBefund({ inventar: W.INVENTAR, bewegungen: [], schichten: [], rueckgaben: [], heute: W.HEUTE, nurRueckgaben: true }));
  for (const view of ["fzliste", "fzwartung", "fzfuehrerschein"]) {
    out[`fuhrpark-${view}`] = J(fuhrparkBefund({ lage: W.LAGE, view, flotte: { abgelaufen: 1, ohneDatum: 1 } }));
    out[`fuhrparkLeer-${view}`] = J(fuhrparkBefund({ lage: [], view, flotte: { abgelaufen: 1, ohneDatum: 1 } }));
  }
  out.projekte = J(projekteBefund({ projekte: W.PROJEKTE, nachtraege: [], weeks: [], kataloge: {}, heute: W.HEUTE }));
  out.lnPostfach = J(lnBefund({ liste: W.lnListe(), alle: W.lnListe(), heute: W.HEUTE, postfach: true }));
  out.lnManagement = J(lnBefund({ liste: W.lnListe(), alle: W.lnListe(), heute: W.HEUTE }));
  out.wirtschaftOhne = J(wirtschaftBefund({ zeilen: W.OHNE_ERLOES, einsaetze: [], heute: W.HEUTE, von: "2026-12-01", bis: "2026-12-31" }));
  out.wirtschaftMit = J(wirtschaftBefund({ zeilen: W.MIT_ERLOES, einsaetze: [], heute: W.HEUTE, von: "2026-12-01", bis: "2026-12-31" }));
  out.defizitOhne = J(defizitBefund({ zeilen: W.OHNE_ERLOES }));
  out.defizitMit = J(defizitBefund({ zeilen: W.MIT_ERLOES }));
  return out;
}

const FIX = new URL("./fixtures/aus-cea39e9d30.json", import.meta.url);

describe("hotfix:chiffres_ressourcen_1215 — AUS = l'app d'aujourd'hui, à l'octet", () => {
  it("relevé (et écriture du relevé de référence sur la prod, RES_DUMP)", () => {
    karte(PROD);
    const r = releve();
    if (process.env.RES_DUMP) writeFileSync(process.env.RES_DUMP, JSON.stringify(r, null, 1));
    expect(Object.keys(r).length).toBe(23);
  });
  for (const [nom, k] of [["carte de la prod (clé absente)", PROD], ["« aus »", { ...PROD, [KEY]: "aus" }], ["« ja »", { ...PROD, [KEY]: "ja" }]]) {
    it(`${nom} : chaque sortie égale à la prod cea39e9d30, octet pour octet`, () => {
      if (process.env.RES_DUMP) return;
      expect(existsSync(FIX)).toBe(true);
      const ref = JSON.parse(readFileSync(FIX, "utf8"));
      karte(k);
      const r = releve();
      for (const n of Object.keys(ref)) expect([n, r[n]]).toEqual([n, ref[n]]);
      expect(Object.keys(r).sort()).toEqual(Object.keys(ref).sort());
    });
  }
  it("clé AN : les sorties changent (le banc AUS n'est pas creux)", () => {
    if (process.env.RES_DUMP) return;
    const ref = JSON.parse(readFileSync(FIX, "utf8"));
    karte({ ...PROD, [KEY]: "an" });
    const r = releve();
    const anders = Object.keys(ref).filter((n) => r[n] !== ref[n]).sort();
    expect(anders).toEqual(["defizitOhne", "fuhrpark-fzfuehrerschein", "fuhrpark-fzliste", "fuhrpark-fzwartung", "fuhrparkLeer-fzwartung", "kraftstoff-0", "kraftstoff-3", "kraftstoff-null", "kwOhne", "lnManagement", "lnPostfach", "material", "projekte", "unterkunft", "unterkunftLeer", "vorausblick", "wirtschaftOhne"]);
  });
});
