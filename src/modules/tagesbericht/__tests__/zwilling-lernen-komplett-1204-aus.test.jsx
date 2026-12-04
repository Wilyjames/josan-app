// ============================================================
//  M10 (04.12) LOT T10 « Apprendre complet » — AUS À L'OCTET (clé client zwilling:lernen_komplett_1204). VRAI React, rendu serveur.
//  Les empreintes md5 (fixtures/zwilling-lernen-komplett-1204-aus.json) ont été prises sur la BASE 05c911c11 (m3/train13-1204, avant
//  tout changement du lot) avec les scènes de _lernen-komplett-aus-szenen.js : les SORTIES PURES de zwillingLernen.js et entlastung.js
//  sur l'extrait prod du 28.11 (fixture ablaeufe-prod-20261128-schutz.json) et le RENDU de LernKarte, EntlastungKarte, du Cockpit qui
//  les monte et de l'onglet Abläufe. Paires base ↔ branche sous chaque forme d'AUS (clé absente, « aus », « AN », « an » sans la clé
//  du lot L). Sous AN (Leitung, clé du lot L), la carte CHANGE (contre-épreuve) ; le reste du Cockpit, à l'octet.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { PUR, RENDU, md5 } from "./_lernen-komplett-aus-szenen.js";
import { LERNEN_KOMPLETT_SCHALTER } from "../zwillingLernenKomplett.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-lernen-komplett-1204-aus.json"), "utf8"));
const AUS = [{}, { [LERNEN_KOMPLETT_SCHALTER]: "aus" }, { [LERNEN_KOMPLETT_SCHALTER]: "AN" }, { [LERNEN_KOMPLETT_SCHALTER]: "an " }, { [LERNEN_KOMPLETT_SCHALTER]: true }];
const hash = (h) => ({ md5: md5(h), laenge: h.length });

describe("zwilling:lernen_komplett_1204 — AUS = la base 05c911c11 à l'octet", () => {
  it("empreinte prise sur la base ; mêmes scènes", () => {
    expect(BASIS.basis).toBe("05c911c11");
    expect(Object.keys(BASIS.pur)).toEqual(Object.keys(PUR));
    expect(Object.keys(BASIS.rendu)).toEqual(Object.keys(RENDU));
  });
  for (const [name, f] of Object.entries(PUR)) {
    it(`pur · ${name} : la sortie de la base`, () => { expect(hash(f()), name).toEqual(BASIS.pur[name]); });
  }
  for (const [name, f] of Object.entries(RENDU)) {
    it(`rendu · ${name} : clé absente / « aus » / « AN » / « an␠ » / true → md5 de la base`, () => {
      for (const aus of AUS) expect(hash(f(aus)), `${name} ${JSON.stringify(aus)}`).toEqual(BASIS.rendu[name]);
    });
  }
  it("clé « an » SANS la clé du lot L (zwilling:lernen_1203 AUS) : la carte reste absente, le Cockpit de la base", () => {
    const an = { [LERNEN_KOMPLETT_SCHALTER]: "an" };
    expect(hash(RENDU.lernKarteAus(an))).toEqual(BASIS.rendu.lernKarteAus);
  });
  it("clé « an » HORS Leitung (Einsatzleitung) : rien, comme la base", () => {
    expect(hash(RENDU.lernKarteEL({ [LERNEN_KOMPLETT_SCHALTER]: "an" }))).toEqual(BASIS.rendu.lernKarteEL);
  });
  it("clé « an » : l'Entlastung repliée et les sorties pures ne changent pas (le juge n'agit qu'au clic)", () => {
    expect(hash(RENDU.entlastungKarte({ [LERNEN_KOMPLETT_SCHALTER]: "an" }))).toEqual(BASIS.rendu.entlastungKarte);
    for (const [name, f] of Object.entries(PUR)) expect(hash(f()), name).toEqual(BASIS.pur[name]);
  });
  it("contre-épreuve AN (Leitung) : la carte complète est là, le reste du Cockpit à l'octet autour", () => {
    const an = { [LERNEN_KOMPLETT_SCHALTER]: "an" };
    const h = RENDU.lernKarteProd(an);
    expect(md5(h)).not.toBe(BASIS.rendu.lernKarteProd.md5);
    expect(h).toContain("data-lern-komplett");
    for (const n of ["cockpitLernen", "cockpitEntlastung", "tabLernen"]) {
      const c = RENDU[n](an);
      expect(md5(c), n).not.toBe(BASIS.rendu[n].md5);
      const basisHtml = RENDU[n]({});
      const schnitt = (x) => x.replace(/<div[^>]*data-cockpit="lernen"[\s\S]*?(?=<div[^>]*data-cockpit="was-waere")/, "");
      expect(schnitt(c), n).toBe(schnitt(basisHtml));
      expect(hash(basisHtml), n).toEqual(BASIS.rendu[n]);
    }
  });
});
