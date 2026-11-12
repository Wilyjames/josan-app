// rev-statistik D4 (11.11.2026) — TRANCHÉ (ordre de le propriétaire, 00:25Z) : une position
// de coût SANS date garde la règle d'aujourd'hui : elle compte dans chaque période
// (aucun montant ne disparaît d'un écran). La date doit venir du collecteur
// (sammler.js, lot J — H1 de l'audit). Ce banc fige la règle pour qu'un changement
// soit une décision, pas un effet de bord.
import { describe, it, expect } from "vitest";
import { positionenDerPeriode } from "../logic.js";

describe("rev-statistik D4 — position sans date : règle inchangée", () => {
  const ohne = { id: "p1", kategorie: "material", betrag: 100, datum: null };
  const mit = { id: "p2", kategorie: "material", betrag: 50, datum: "2026-09-15" };
  it("sans date : présente en septembre, en octobre et en Jahr ; datée : seulement dans sa période", () => {
    const ids = (p, a) => positionenDerPeriode([ohne, mit], p, a).map((k) => k.id).sort();
    expect(ids("monat", "2026-09-01")).toEqual(["p1", "p2"]);
    expect(ids("monat", "2026-10-01")).toEqual(["p1"]);
    expect(ids("jahr", "2026-01-01")).toEqual(["p1", "p2"]);
  });
});
