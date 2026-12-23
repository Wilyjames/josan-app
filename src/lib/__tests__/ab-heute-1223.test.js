// A4 (23.12.2026) : une période qui a commencé s'inscrit à partir d'aujourd'hui, clé allumée seulement.
import { describe, it, expect } from "vitest";
import { abTag, abHeute, abHeuteAn } from "../abHeute1223.js";

const heute = "2026-12-23", woche = { maId: "p1", von: "2026-12-21", bis: "2026-12-25" };
describe("ressourcen:zuweisen_ab_heute_1223", () => {
  it("AUS (défaut) : l'objet reçu, le même", () => { expect(abHeuteAn()).toBe(false); expect(abHeute(woche, { heute })).toBe(woche); });
  it("AN : commence aujourd'hui, le reste inchangé", () => { expect(abHeute(woche, { an: true, heute })).toEqual({ ...woche, von: heute }); });
  it("AN : passé, futur, aujourd'hui et sans date restent tels quels", () => {
    for (const z of [{ von: "2026-12-14", bis: "2026-12-18" }, { von: "2026-12-28", bis: "2027-01-01" }, { von: heute, bis: heute }, { von: "", bis: "" }, null]) expect(abHeute(z, { an: true, heute })).toBe(z);
    expect(abHeute({ von: "2026-12-21", bis: null }, { an: true, heute }).von).toBe(heute);
  });
});

describe("abTag : la date choisie", () => {
  const W = [{ name: "A", von: "2026-12-21", bis: "2026-12-25" }, { name: "B", von: "2026-12-24", bis: "2026-12-25" }, { name: "C", von: "2026-12-21", bis: "2026-12-22" }];
  it("chacun commence ce jour-là ou plus tard ; qui n'a plus de Schicht n'est pas inscrit", () => {
    const { mit, ohne } = abTag(W, "2026-12-23");
    expect(mit.map((p) => [p.name, p.von])).toEqual([["A", "2026-12-23"], ["B", "2026-12-24"]]);
    expect(ohne.map((p) => p.name)).toEqual(["C"]);
  });
  it("un jour passé choisi exprès : les jours du plan", () => {
    expect(abTag(W, "2026-12-21").mit).toEqual(W);
  });
});
