// A4 (23.12.2026) : une période qui a commencé s'inscrit à partir d'aujourd'hui, clé allumée seulement.
import { describe, it, expect } from "vitest";
import { abHeute, abHeuteAn } from "../abHeute1223.js";

const heute = "2026-12-23", woche = { maId: "p1", von: "2026-12-21", bis: "2026-12-25" };
describe("ressourcen:zuweisen_ab_heute_1223", () => {
  it("AUS (défaut) : l'objet reçu, le même", () => { expect(abHeuteAn()).toBe(false); expect(abHeute(woche, { heute })).toBe(woche); });
  it("AN : commence aujourd'hui, le reste inchangé", () => { expect(abHeute(woche, { an: true, heute })).toEqual({ ...woche, von: heute }); });
  it("AN : passé, futur, aujourd'hui et sans date restent tels quels", () => {
    for (const z of [{ von: "2026-12-14", bis: "2026-12-18" }, { von: "2026-12-28", bis: "2027-01-01" }, { von: heute, bis: heute }, { von: "", bis: "" }, null]) expect(abHeute(z, { an: true, heute })).toBe(z);
    expect(abHeute({ von: "2026-12-21", bis: null }, { an: true, heute }).von).toBe(heute);
  });
});
