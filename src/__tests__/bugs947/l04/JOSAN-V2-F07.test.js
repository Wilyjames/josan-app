// ============================================================
//  BUGS-947 · L04 · JOSAN-V2-F07 (C-SUR) — « 1.500 » VALAIT UN ET DEMI.
//
//  `src/lib/eingabeUrteil.js` jugeait et posait les nombres avec
//  `Number(t.replace(",", "."))`. Deux trous dans une seule ligne :
//
//   ① `String.replace` avec une chaine ne remplace que la PREMIERE virgule ;
//   ② le point n'etait jamais lu comme separateur de milliers.
//
//  « 1.500 » — mille cinq cents sur un clavier allemand — traversait donc la
//  porte SANS un mot et se posait a 1,5. Ce n'est pas un refus mal dit, c'est
//  un resultat faux : exactement ce que la maison refuse (« un refus dit
//  toujours pourquoi », 09.08 ; « aucune valeur inventee », F2).
//
//  Ce banc echoue sur le code d'avant : `zahlWert("1.500")` y rendait 1.5 et
//  `zahlUrteil("1.500", {max: 168})` y rendait "" (accepte).
// ============================================================
import { describe, it, expect } from "vitest";
import { deZahl, zahlUrteil, zahlWert } from "../../../lib/eingabeUrteil.js";

const MOTIV = "Bitte eine Zahl eingeben";

describe("JOSAN-V2-F07 · le point des milliers se lit comme un millier", () => {
  it("① « 1.500 » vaut mille cinq cents, pas un et demi", () => {
    expect(zahlWert("1.500")).toBe(1500);
    expect(deZahl("1.500")).toBe(1500);
    expect(zahlWert("12.000")).toBe(12000);
    expect(zahlWert("1.500.000")).toBe(1500000);
    expect(zahlWert("-1.500")).toBe(-1500);
  });

  it("② et la porte des heures hebdomadaires le REFUSE, motif en main", () => {
    // 1500 h par semaine : hors de [0, 168]. Avant, la valeur devenait 1,5 et
    // passait en silence — le champ acceptait une frappe qu'il mesurait faux.
    expect(zahlUrteil("1.500", { min: 0, max: 168, motiv: MOTIV })).toBe(MOTIV);
  });

  it("③ « 1.234,56 » : milliers ET decimale dans la meme frappe", () => {
    expect(zahlWert("1.234,56")).toBe(1234.56);
    expect(zahlUrteil("1.234,56", { min: 0, max: 2000 })).toBe("");
  });

  it("④ deux virgules ne se posent plus : elles se refusent", () => {
    // Avant : "1,2,3" -> "1.2,3" -> NaN, donc deja refuse. Ce qui change est
    // que le refus est le MEME quelle que soit la forme ambigue.
    expect(zahlWert("1,2,3")).toBe("");
    expect(zahlUrteil("1,2,3", { motiv: MOTIV })).toBe(MOTIV);
    expect(zahlWert("1.5.5")).toBe("");
    expect(zahlUrteil("1.5.5", { motiv: MOTIV })).toBe(MOTIV);
  });

  it("⑤ CE QUI NE CHANGE PAS : la decimale anglo-saxonne et la virgule", () => {
    expect(zahlWert("37.5")).toBe(37.5);
    expect(zahlWert("37,5")).toBe(37.5);
    expect(zahlWert("40")).toBe(40);
    expect(zahlWert("")).toBe("");
    expect(zahlWert("   ")).toBe("");
    expect(zahlWert("vier")).toBe("");
    expect(zahlWert("+5")).toBe(5);
    expect(zahlWert(".5")).toBe(0.5);
    // Un entier qui commence par zero n'est pas une notation de milliers :
    // « 0.500 » reste un demi.
    expect(zahlWert("0.500")).toBe(0.5);
  });

  it("⑥ les bornes et le « ganz » jugent la valeur VRAIE", () => {
    expect(zahlUrteil("", { min: 0, max: 168 })).toBe("");
    expect(zahlUrteil("40", { min: 0, max: 168 })).toBe("");
    expect(zahlUrteil("-1", { min: 0, max: 168, motiv: MOTIV })).toBe(MOTIV);
    expect(zahlUrteil("999", { min: 0, max: 168 })).toBe(MOTIV);
    expect(zahlUrteil("vier", { min: 0 })).toBe(MOTIV);
    // « 1.500 » est bien un ENTIER une fois lu correctement.
    expect(zahlUrteil("1.500", { min: 0, max: 5000, ganz: true })).toBe("");
    expect(zahlUrteil("1.234,56", { ganz: true, motiv: MOTIV })).toBe(MOTIV);
  });

  it("⑦ un champ vide reste vide, jamais zero (F2)", () => {
    expect(deZahl("")).toBeNaN();
    expect(zahlWert("")).not.toBe(0);
  });
});
