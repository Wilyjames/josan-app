// nav:mitte_je_profil_1223 : la place du milieu de la barre du téléphone = le premier écran de travail du profil ; rien d'autre ne bouge ; AUS = hier.
import { describe, it, expect } from "vitest";
import { mobbarAnsichten } from "../menue.js";
import { MITTE, mitteFuer, verdraengt } from "../mobbarMitte1223.js";
import { ansichtenVon } from "../roles.js";
const nav = [["A", [["lage", "Lage", "·"], ["assistent", "Josan-Assistent", "·"]]], ["B", [["plan", "Wochenplan", "·"], ["fzliste", "Fahrzeuge", "·"]]]];
const ids = (o) => mobbarAnsichten(nav, null, { anzahl: 2, ...o }).map((x) => x[0]);
describe("la place du milieu", () => {
  it("arrivée, écran du milieu ouvert, autre écran ouvert, droit absent", () => {
    expect(ids({ aktuell: "lage" })).toEqual(["lage", "assistent"]);   // hier
    expect(ids({ aktuell: "lage", mitte: "" })).toEqual(["lage", "assistent"]);
    expect(ids({ aktuell: "lage", mitte: "fzliste" })).toEqual(["lage", "fzliste"]);
    expect(ids({ aktuell: "fzliste", mitte: "fzliste" })).toEqual(["lage", "fzliste"]);   // elle ne change pas de place quand on l'ouvre
    expect(mobbarAnsichten(nav, null, { aktuell: "lage", anzahl: 2, mitte: "fzliste" })[1]).toEqual(["fzliste", "Fuhrpark", "·"]); expect(nav[1][1][1][1]).toBe("Fahrzeuge");   // le menu garde son nom
    expect(ids({ aktuell: "plan", mitte: "fzliste" })).toEqual(["plan", "fzliste"]);
    expect(ids({ aktuell: "lage", mitte: "verlauf" })).toEqual(["lage", "assistent"]);
    expect(ids({ aktuell: "lage", mitte: "fzliste", anzahl: 3 })).toEqual(["lage", "fzliste", "assistent"]);
  });
  it("ce qui était au milieu va en tête du menu", () => {
    const o = { aktuell: "lage", anzahl: 2 };
    expect(verdraengt(mobbarAnsichten(nav, null, o), mobbarAnsichten(nav, null, { ...o, mitte: "fzliste" })).map((x) => x[0])).toEqual(["assistent"]);
  });
  it("neuf profils, chacun un écran de son menu ; clé éteinte ou autre profil : rien", () => {
    expect(Object.keys(MITTE)).toHaveLength(9);
    for (const [p, v] of Object.entries(MITTE)) { expect(ansichtenVon(p), p).toContain(v); expect(mitteFuer(p, () => true)).toBe(v); expect(mitteFuer(p, () => false)).toBe(""); }
    expect(mitteFuer("kraftstoff", () => true)).toBe(""); expect(mitteFuer("master", () => { throw new Error("x"); })).toBe("");
  });
});
