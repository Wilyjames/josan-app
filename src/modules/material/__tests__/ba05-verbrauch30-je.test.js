// BA-05 · VT2609 material-6 : la consommation sur 30 jours, calculée par le
// module (App.jsx la relisait d'un champ que le catalogue ne porte pas).
import { describe, it, expect } from "vitest";
import { verbrauch30Je, materialAnalyse } from "../bestandslage.js";

const heute = "2026-11-12";
const V = [
  { id: "1", artikelId: "a", menge: 4, schicht: { tag: "2026-11-01" }, storniert: false },
  { id: "2", artikelId: "a", menge: 2, schicht: { tag: "2026-10-13" }, storniert: false },
  { id: "3", artikelId: "a", menge: 9, schicht: { tag: "2026-10-01" }, storniert: false }, // hors fenêtre
  { id: "4", artikelId: "a", menge: 5, schicht: { tag: "2026-11-05" }, storniert: true },  // stornierte
  { id: "5", artikelId: "b", menge: 1, ts: "2026-11-11T22:30:00.000Z" },                   // jour Berlin 12.11
];

describe("verbrauch30Je", () => {
  it("somme par article, fenêtre de 30 jours Berlin, sans les lignes stornierten", () => {
    const m = verbrauch30Je(V, { heute });
    expect(m.get("a")).toBe(6);
    expect(m.get("b")).toBe(1);
  });
  it("alimente le volet Überbestand de materialAnalyse", () => {
    const m = verbrauch30Je(V, { heute });
    const r = materialAnalyse([], [{ artikelId: "a", name: "A", menge: 100, verbrauch30: m.get("a") ?? 0 }]);
    expect(r.ueberbestand.map((x) => x.name)).toEqual(["A"]);
  });
});
