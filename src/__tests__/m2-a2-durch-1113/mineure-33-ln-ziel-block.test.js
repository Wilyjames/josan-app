// M2.a2-durch (13.11) — FAUTE-A2-partiels-33 (mineure) : le lien « LN fehlt » prenait
// la première Schicht du MA ce jour-là ; avec deux Schichten le même jour, il
// pouvait viser la mauvaise carte. Le LN manquant porte son bloc.
import { describe, it, expect, vi } from "vitest";

vi.mock("../../lib/woche.js", () => ({
  weekEinsaetze: () => [
    { tag: 2, block: 0, name: "MA A" },
    { tag: 2, block: 1, name: "MA A" },
  ],
}));
const { lnZiel } = await import("../../modules/ma/lnZiel.js");
const weeks = [{ tag: "KW-X" }];

describe("FAUTE-A2-partiels-33 · le lien vise la Schicht du LN", () => {
  it("le bloc du LN manquant décide", () => {
    expect(lnZiel(weeks, { weekTag: "KW-X", tag: 2, block: 1 }, "MA A")).toEqual({ wi: 0, block: 1, tag: 2 });
  });
  it("sans bloc : la première du jour, comme avant", () => {
    expect(lnZiel(weeks, { weekTag: "KW-X", tag: 2 }, "MA A")).toEqual({ wi: 0, block: 0, tag: 2 });
  });
});
