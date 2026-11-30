// L1 · 30.11.2026 (C04-AEND) — la règle pure de la sortie de « Problem » (module neuf, banc compagnon de problem-aufgehoben.test.js).
import { describe, it, expect } from "vitest";
import { problemAufgehoben, erledigteProblemNotifs } from "../../modules/notifications/problemAufgehoben.js";

describe("C04 · la règle", () => {
  it("la règle : sortie de Problem vers un statut qui n'annule pas", () => {
    expect(problemAufgehoben("Problem", "Erfolgreich")).toBe(true);
    expect(problemAufgehoben("Problem", "")).toBe(true);
    expect(problemAufgehoben("Problem", "Storniert"), "le storno a sa purge (n°187)").toBe(false);
    expect(problemAufgehoben("Erfolgreich", "Problem")).toBe(false);
    expect(problemAufgehoben("geplant", "Erfolgreich")).toBe(false);
    expect(erledigteProblemNotifs([{ id: "a", typ: "schicht_problem", ziel: { weekTag: "W", block: 0, tag: 2 } },
      { id: "b", typ: "schicht_problem", ziel: { weekTag: "W", block: 0, tag: 3 } },
      { id: "c", typ: "baustelle_storniert", ziel: { weekTag: "W", block: 0, tag: 2 } }], { weekTag: "W", block: 0, tag: 2 })).toEqual(["a"]);
  });

});
