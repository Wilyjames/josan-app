//  S052-7 (LOW) — une cellule sans ligne nommee designait la LIGNE 0.
//
//  `Number(null)` et `Number("")` valent ZERO. Une demande de correction qui
//  nomme un tableau et un champ SANS ligne (« cette colonne, pas une ligne
//  precise ») devenait donc une demande sur sa PREMIERE ligne. Et `undefined`
//  donnait `NaN`, qui tombait bien sur `null` : les deux formes de l'absence
//  ne se lisaient pas pareil.
import { describe, it, expect } from "vitest";
import { entscheidungEintrag, D_KORREKTUR } from "../../../lib/dokument/objekt.js";

const mit = (zeile) => entscheidungEintrag({
  art: D_KORREKTUR, am: "2026-10-07T08:00:00Z", von: "m-chef", version: 1,
  anfrageArt: "manager", grund: "Spalte falsch",
  zellen: [{ tabelle: "stunden", feld: "pause", zeile }],
}).zellen[0].zeile;

describe("S052-7 — l'absence de ligne n'est pas la ligne zero", () => {
  it("null n'est pas 0", () => {
    expect(mit(null)).toBe(null);
  });

  it("la chaine vide n'est pas 0 non plus", () => {
    expect(mit("")).toBe(null);
  });

  it("undefined ne l'etait deja pas", () => {
    expect(mit(undefined)).toBe(null);
  });

  it("mais la ligne 0 reste la ligne 0 quand on la nomme", () => {
    expect(mit(0)).toBe(0);
    expect(mit("0")).toBe(0);
  });

  it("et les autres lignes ne bougent pas", () => {
    expect(mit(3)).toBe(3);
    expect(mit("12")).toBe(12);
  });

  it("une ligne illisible reste nulle", () => {
    expect(mit("zwei")).toBe(null);
    expect(mit(1.5)).toBe(null);
  });
});
