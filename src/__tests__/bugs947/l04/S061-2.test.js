// ============================================================
//  BUGS-947 · L04 · S061-2 (MEDIUM) — « 1.500 » DANS LE CHAMP DES HEURES.
//
//  Meme defaut que JOSAN-V2-F07, vu depuis l'appelant visible : le champ
//  « Stunden pro Woche » (LohnBereich.jsx, borne 0–168) appelle
//  `zahlUrteil(v, {min:0, max:168})` puis `zahlWert(v)`. Avec
//  `Number(t.replace(",","."))`, « 1.500 » devenait 1,5 : la porte l'acceptait
//  et le magasin recevait un et demi au lieu de mille cinq cents. Le refus
//  n'etait pas mal dit, il n'avait pas lieu.
//
//  Repare par le meme lecteur unique (`deZahl`) que F07.
// ============================================================
import { describe, it, expect } from "vitest";
import { zahlUrteil, zahlWert } from "../../../lib/eingabeUrteil.js";

const PORTE = (v) => zahlUrteil(v, { min: 0, max: 168, motiv: "Bitte eine Zahl eingeben — Stunden pro Woche" });

describe("S061-2 · le champ des heures hebdomadaires ne pose plus un et demi", () => {
  it("① « 1.500 » est refuse, avec son motif", () => {
    expect(PORTE("1.500")).toBe("Bitte eine Zahl eingeben — Stunden pro Woche");
    expect(zahlWert("1.500")).toBe(1500);
    expect(zahlWert("1.500")).not.toBe(1.5);
  });

  it("② et « 1.500 » n'entre pas dans le magasin a 1,5", () => {
    // La chaine de l'ecran : la porte refuse -> onCommit n'est pas appele.
    const magasin = {};
    const commit = (v) => { if (PORTE(v)) return; magasin.zielStundenWoche = zahlWert(v); };
    commit("1.500");
    expect(magasin.zielStundenWoche).toBeUndefined();
  });

  it("③ les frappes legitimes du champ passent toujours", () => {
    for (const [v, n] of [["40", 40], ["37,5", 37.5], ["37.5", 37.5], ["168", 168], ["0", 0]]) {
      expect(PORTE(v), `${v} doit passer`).toBe("");
      expect(zahlWert(v)).toBe(n);
    }
    expect(PORTE("")).toBe("");
    expect(zahlWert("")).toBe("");
  });

  it("④ et les frappes hors bornes restent refusees", () => {
    for (const v of ["-1", "169", "1000", "vier"]) {
      expect(PORTE(v), `${v} doit etre refuse`).not.toBe("");
    }
  });
});
