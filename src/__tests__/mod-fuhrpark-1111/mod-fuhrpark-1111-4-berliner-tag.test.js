// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « fuhrpark » (lot a/mod-fuhrpark-1111) — ④ le jour d'une Zuordnung est celui de Berlin (affectation de nuit).
//  Banc de COMPORTEMENT : rouge sur la tête de départ, vert après.
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrzeugFuerMitarbeiterAm, mitarbeiterFuerFahrzeugAm } from "../../modules/fuhrpark/logic.js";

describe("④ le jour d'une Zuordnung est celui de Berlin", () => {
  // Mardi 10.11 → mercredi 11.11.2026, 00:30 à Berlin (23:30Z) : Anna rend fz1 et prend fz2.
  const NACHT = "2026-11-10T23:30:00.000Z";
  const zuordnungen = [
    { id: "a", fahrzeugId: "fz1", mitarbeiterId: "anna", von: "2026-11-01T08:00:00.000Z", bis: NACHT },
    { id: "b", fahrzeugId: "fz2", mitarbeiterId: "anna", von: NACHT, bis: null },
  ];

  it("la Fahrt du 10.11 reste sur l'ancienne voiture", () => {
    expect(fahrzeugFuerMitarbeiterAm(zuordnungen, "anna", "2026-11-10")).toBe("fz1");
    expect(fahrzeugFuerMitarbeiterAm(zuordnungen, "anna", "2026-11-11")).toBe("fz2");
    expect(mitarbeiterFuerFahrzeugAm(zuordnungen, "fz2", "2026-11-10")).toBe(null);
    expect(mitarbeiterFuerFahrzeugAm(zuordnungen, "fz2", "2026-11-11").mitarbeiterId).toBe("anna");
  });

  it("une période saisie par date (minuit UTC) garde son jour", () => {
    const z = [{ id: "c", fahrzeugId: "fz3", mitarbeiterId: "ben", von: "2026-09-10T00:00:00.000Z", bis: "2026-09-20T00:00:00.000Z" }];
    expect(mitarbeiterFuerFahrzeugAm(z, "fz3", "2026-09-09")).toBe(null);
    expect(mitarbeiterFuerFahrzeugAm(z, "fz3", "2026-09-10").mitarbeiterId).toBe("ben");
    expect(mitarbeiterFuerFahrzeugAm(z, "fz3", "2026-09-20").mitarbeiterId).toBe("ben");
    expect(mitarbeiterFuerFahrzeugAm(z, "fz3", "2026-09-21")).toBe(null);
  });
});
