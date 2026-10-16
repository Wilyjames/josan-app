// ============================================================
//  BUGS-947 · L01 — LE BANC DE LA REGLE NEUVE : lib/bugs947/monatsgarde.js
//
//  Elle sort du monolithe pour deux raisons. La première est de fond :
//  une semaine à cheval sur deux mois A DEUX MOIS, et un geste qui touche
//  ses sept jours doit demander les deux — c'est une règle, et une règle
//  se mesure. La seconde est mécanique : les registres de LAUF 4 portent
//  27 222 citations `App.jsx:<n>`, donc rien ne s'insère là-bas.
// ============================================================
import { describe, expect, it } from "vitest";
import { wochenMonate, tageMonate, ersterGesperrterMonat, gesperrterWochenMonat } from "../../../lib/bugs947/monatsgarde.js";

describe("monatsgarde · les mois qu'une semaine couvre vraiment", () => {
  it("une semaine entiere dans un mois ne rend qu'un mois", () => {
    expect(wochenMonate("2026-03-02")).toEqual(["2026-03"]);
  });

  it("une semaine A CHEVAL rend ses DEUX mois, dans l'ordre du calendrier", () => {
    expect(wochenMonate("2026-03-30")).toEqual(["2026-03", "2026-04"]);
    expect(wochenMonate("2026-12-28")).toEqual(["2026-12", "2027-01"]);
  });

  it("un lundi illisible ne rend rien, et ne jette pas", () => {
    expect(wochenMonate("")).toEqual([]);
    expect(wochenMonate(null)).toEqual([]);
    expect(wochenMonate("pas une date")).toEqual([]);
  });

  it("tageMonate ne regarde que les jours NOMMES", () => {
    expect(tageMonate("2026-03-30", [0, 1])).toEqual(["2026-03"]);
    expect(tageMonate("2026-03-30", [0, 5])).toEqual(["2026-03", "2026-04"]);
    expect(tageMonate("2026-03-30", [])).toEqual([]);
    expect(tageMonate("2026-03-30", null)).toEqual([]);
  });
});

describe("monatsgarde · la porte du mois clos", () => {
  it("rend la cle du mois clos, meme quand c'est le SECOND mois", async () => {
    expect(await gesperrterWochenMonat("2026-03-30", (mk) => mk === "2026-04")).toBe("2026-04");
    expect(await gesperrterWochenMonat("2026-03-30", (mk) => mk === "2026-03")).toBe("2026-03");
  });

  it("rend \"\" quand rien n'est clos", async () => {
    expect(await gesperrterWochenMonat("2026-03-30", () => false)).toBe("");
  });

  it("une lecture qui JETTE ne ferme rien : le geste ordinaire passe", async () => {
    const quiJette = () => { throw new Error("Netz weg"); };
    expect(await ersterGesperrterMonat(["2026-03"], quiJette)).toBe("");
    expect(await gesperrterWochenMonat("2026-03-30", quiJette)).toBe("");
  });

  it("sans lecteur, la porte ne refuse rien", async () => {
    expect(await ersterGesperrterMonat(["2026-03"], null)).toBe("");
    expect(await ersterGesperrterMonat(null, () => true)).toBe("");
  });

  it("elle s'arrete au PREMIER mois clos, sans relire les suivants", async () => {
    const vus = [];
    const r = await ersterGesperrterMonat(["2026-03", "2026-04"], (mk) => { vus.push(mk); return true; });
    expect(r).toBe("2026-03");
    expect(vus).toEqual(["2026-03"]);
  });
});
