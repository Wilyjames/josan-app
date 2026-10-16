// ============================================================
//  BUGS-947 · L01 · S011-3 — « 1.000 » VALAIT 1, ET « 1.000,5 » VALAIT NaN.
//
//  La Menge du matériel du plan était lue par
//  `+(String(m.menge||"").replace(",","."))`. La virgule décimale était
//  comprise ; le POINT DES MILLIERS, non. Le contrôle de manque
//  (`mg>st.imLager`, la pastille rouge « fehlt ») était donc faux dans les
//  deux sens dès qu'une quantité était tapée à l'allemande.
//
//  La règle refuse de deviner : elle est dans lib/bugs947/deZahl.js et se
//  rejoue ici sur de vraies saisies. Elle ne casse PAS l'autre moitié des
//  écritures — « 1.5 » vaut toujours 1,5, là où « enlever tous les points »,
//  que proposait le rapport, en aurait fait 15.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { deMenge } from "../../../lib/bugs947/deZahl.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
// L'ancienne lecture, mot pour mot, pour montrer l'ecart.
const avant = (v) => +(String(v || "").replace(",", "."));

describe("S011-3 · la regle, rejouee sur de vraies saisies", () => {
  it("LE DEFAUT : le point des milliers", () => {
    expect(avant("1.000")).toBe(1);          // ce qu'on avait
    expect(deMenge("1.000")).toBe(1000);     // ce qu'on a
    expect(Number.isNaN(avant("1.000,5"))).toBe(true);
    expect(deMenge("1.000,5")).toBe(1000.5);
    expect(Number.isNaN(avant("1.000.000"))).toBe(true);
    expect(deMenge("1.000.000")).toBe(1000000);
    expect(deMenge("2.750,25")).toBe(2750.25);
  });

  it("CE QUI MARCHAIT DEJA marche encore — aucune saisie ne regresse", () => {
    for (const v of ["1,5", "1.5", "1000", "12", "0", "-2,5", "1.2345", ""]) {
      expect(deMenge(v)).toBe(avant(v));
    }
  });

  it("une saisie illisible reste NaN, donc ne declenche aucune alerte inventee", () => {
    expect(Number.isNaN(deMenge("abc"))).toBe(true);
    // mg>0 && mg>st.imLager : NaN est faux dans les deux comparaisons.
    const mg = deMenge("abc");
    expect(mg > 0).toBe(false);
    expect(mg > 5).toBe(false);
  });

  it("un champ vide vaut 0 : un champ vide n'est pas un manque", () => {
    expect(deMenge("")).toBe(0);
    expect(deMenge(null)).toBe(0);
    expect(deMenge(undefined)).toBe(0);
    expect(deMenge("   ")).toBe(0);
  });

  it("un nombre deja numerique passe tel quel", () => {
    expect(deMenge(12.5)).toBe(12.5);
    expect(deMenge(0)).toBe(0);
  });
});

describe("S011-3 · l'ecran lit par la regle", () => {
  it("la ligne du plan appelle deMenge", () => {
    expect(APP).not.toContain('const mg=+(String(m.menge||"").replace(",","."));');
    expect(APP).toContain("const mg=deMenge(m.menge);");
  });
});
