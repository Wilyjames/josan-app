// ============================================================
//  ZWILLING · LOT L « Das Netz lernt » — AUS À L'OCTET (M10, 03.12 ; clé zwilling:lernen_1203). VRAI React, rendu serveur.
//  Les empreintes md5 (fixtures/zwilling-lernen-1203-aus.json) ont été prises sur la BASE fc3f77f57a (prod du 03.12, avant
//  tout changement du lot) avec les scènes de _lernen-aus-szenen.js : le Cockpit avec mesure lue, mesure illisible, mesure
//  éteinte, et l'onglet Abläufe entier. Paires : base ↔ branche, sous chaque forme d'AUS (clé absente, « aus », « AN »,
//  clé « an » hors Leitung ; Cockpit seul : clé « an » sans tagesbericht:netz). Sous AN (Leitung), le rendu CHANGE (contre-épreuve).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { SZENEN, KARTE_BASIS } from "./_lernen-aus-szenen.js";
import { LERNEN_SCHALTER } from "../zwillingLernen.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-lernen-1203-aus.json"), "utf8"));
const md5 = (h) => crypto.createHash("md5").update(h).digest("hex");
const AUS = [{}, { [LERNEN_SCHALTER]: "aus" }, { [LERNEN_SCHALTER]: "AN" }];

describe("zwilling:lernen_1203 — AUS = la base fc3f77f57a à l'octet", () => {
  it("empreinte prise sur la base", () => {
    expect(BASIS.basis).toBe("fc3f77f57a");
    expect(Object.keys(BASIS.szenen)).toEqual(Object.keys(SZENEN));
  });
  for (const [name, f] of Object.entries(SZENEN)) {
    it(`${name} : clé absente / « aus » / « AN » → md5 de la base`, () => {
      for (const aus of AUS) {
        const h = f({ ...KARTE_BASIS, ...aus });
        expect({ md5: md5(h), laenge: h.length }, `${name} ${JSON.stringify(aus)}`).toEqual(BASIS.szenen[name]);
      }
    });
  }
  it("clé « an » HORS Leitung (Einsatzleitung, Mitarbeiter) : le Cockpit de la base à l'octet", () => {
    for (const drole of ["einsatzleiter", "ma", "qm"]) for (const n of ["cockpit", "cockpitNichtGelesen", "cockpitOhneMessungKey"]) {
      const h = SZENEN[n]({ ...KARTE_BASIS, [LERNEN_SCHALTER]: "an" }, { drole });
      expect(md5(h), `${n} ${drole}`).toBe(BASIS.szenen[n].md5);
    }
  });
  it("clé « an » sans tagesbericht:netz (le Cockpit monté seul) : la base à l'octet", () => {
    for (const n of ["cockpit", "cockpitNichtGelesen", "cockpitOhneMessungKey"]) {
      const h = SZENEN[n]({ ...KARTE_BASIS, [LERNEN_SCHALTER]: "an", "tagesbericht:netz": "aus" });
      expect(md5(h), n).toBe(BASIS.szenen[n].md5);
    }
  });
  it("clé « an » sans la mesure (zwilling:messung_1203 AUS) : la base à l'octet", () => {
    const h = SZENEN.cockpitOhneMessungKey({ ...KARTE_BASIS, [LERNEN_SCHALTER]: "an" });
    expect(md5(h)).toBe(BASIS.szenen.cockpitOhneMessungKey.md5);
  });
  it("contre-épreuve AN (Leitung) : la carte est là, le reste du Cockpit inchangé autour", () => {
    for (const n of ["cockpit", "cockpitNichtGelesen", "tab"]) {
      const h = SZENEN[n]({ ...KARTE_BASIS, [LERNEN_SCHALTER]: "an" });
      expect(md5(h), n).not.toBe(BASIS.szenen[n].md5);
      expect(h).toContain('data-cockpit="lernen"');
      const ohne = h.replace(/<div[^>]*data-cockpit="lernen"[\s\S]*?(?=<div[^>]*data-cockpit="was-waere")/, "");
      expect({ md5: md5(ohne), laenge: ohne.length }, n).toEqual(BASIS.szenen[n]);
    }
  });
});
