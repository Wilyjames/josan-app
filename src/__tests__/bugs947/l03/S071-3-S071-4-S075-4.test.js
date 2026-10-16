// BUGS-947 / L03 — S071-3, S071-4 (lnwMaterial.js) et S075-4 (nachweis.js)
//
// `zahlVon` ne remplacait que la PREMIERE virgule : « 1.234,5 » devenait
// « 1.234.5 », donc NaN, donc `null` — une quantite effacee sans un mot sur
// un justificatif de prestation. Et « 1.500 » se lisait 1,5 : mille cinq
// cents metres imprimes « 1,5 m ».
//
// Les deux fichiers portent la MEME fonction, mot pour mot. Les deux sont
// corrigees, et ce banc verifie les deux : une seule des deux corrigee
// laisserait le Nachweis et le Vordruck en desaccord sur le meme chiffre.
import { describe, it, expect } from "vitest";
import { zahlVon as zahlVonMaterial } from "../../../lib/lnwMaterial.js";
import { zahlVon as zahlVonNachweis } from "../../../lib/nachweis.js";

const PORTEN = [["lnwMaterial.js", zahlVonMaterial], ["nachweis.js", zahlVonNachweis]];

describe.each(PORTEN)("%s — zahlVon lit le point des milliers", (_nom, zahlVon) => {
  it("1.234,5 vaut mille deux cent trente-quatre et demi", () => {
    expect(zahlVon("1.234,5")).toBe(1234.5);
  });

  it("1.250,5 n est plus efface", () => {
    expect(zahlVon("1.250,5")).toBe(1250.5);
  });

  it("1.500 vaut mille cinq cents, pas un et demi", () => {
    expect(zahlVon("1.500")).toBe(1500);
  });

  it("1.000.000 vaut un million", () => {
    expect(zahlVon("1.000.000")).toBe(1000000);
  });

  it("la virgule allemande simple marche comme avant", () => {
    expect(zahlVon("8,5")).toBe(8.5);
    expect(zahlVon("8,00")).toBe(8);
  });

  it("un point qui ne groupe pas trois chiffres reste une decimale", () => {
    expect(zahlVon("8.5")).toBe(8.5);
    expect(zahlVon("0.1")).toBe(0.1);
    expect(zahlVon("12.75")).toBe(12.75);
  });

  it("un entier nu ne bouge pas", () => {
    expect(zahlVon("350")).toBe(350);
    expect(zahlVon(2)).toBe(2);
    expect(zahlVon("0")).toBe(0);
  });

  it("ce qui n est pas un nombre reste null, et jamais zero", () => {
    expect(zahlVon("")).toBeNull();
    expect(zahlVon(null)).toBeNull();
    expect(zahlVon("abc")).toBeNull();
    expect(zahlVon(true)).toBeNull();
    expect(zahlVon("1,2,3")).toBeNull();
  });

  it("un nombre negatif est refuse, pas rabote", () => {
    expect(zahlVon("-3")).toBeNull();
    expect(zahlVon("-1.500")).toBeNull();
  });
});
