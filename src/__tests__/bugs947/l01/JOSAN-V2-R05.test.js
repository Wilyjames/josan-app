// ============================================================
//  BUGS-947 · L01 · JOSAN-V2-R05 — MINUIT ETAIT UNE HEURE INVALIDE.
//
//  `parseHM` rend des MINUTES depuis minuit, donc `parseHM("00:00")`
//  vaut 0 — et 0 est falsy. `saveIst` se gardait sur
//  `!parseHM(von)||!parseHM(bis)` : une saisie de nuit qui commence ou
//  finit à 00:00 était refusée avec « Zeiten im Format HH:MM », alors que
//  le format était juste. Le relevé de l'homme ne pouvait pas être saisi.
//
//  Ce banc rejoue `parseHM` pour de vrai (lib/format.js s'importe) puis
//  mesure, sur le texte, que la garde de `saveIst` distingue bien « zéro »
//  de « illisible ».
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseHM } from "../../../lib/format.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("JOSAN-V2-R05 · 00:00 est une heure, pas une absence d'heure", () => {
  it("parseHM rend 0 pour minuit et null pour l'illisible — le piege est reel", () => {
    expect(parseHM("00:00")).toBe(0);
    expect(!parseHM("00:00")).toBe(true);        // le piege, mot pour mot
    expect(parseHM("")).toBe(null);
    expect(parseHM("abc")).toBe(null);
    // La garde neuve, rejouee ici : elle laisse passer minuit…
    expect(parseHM("00:00") == null || parseHM("06:00") == null).toBe(false);
    // … et refuse toujours l'illisible.
    expect(parseHM("abc") == null || parseHM("06:00") == null).toBe(true);
  });

  it("saveIst ne se garde plus sur la vacuite de la valeur", () => {
    expect(APP).not.toContain("if(!parseHM(von)||!parseHM(bis))return toast(");
    expect(APP).toContain('if(parseHM(von)==null||parseHM(bis)==null)return toast(tt("Zeiten im Format HH:MM"),"warn");');
  });
});
