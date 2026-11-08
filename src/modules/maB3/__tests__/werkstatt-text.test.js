import { describe, it, expect } from "vitest";
import { werkstattText } from "../werkstattText.js";
describe("werkstattTermin → Zeile", () => {
  it("Inspektion FZ-07 nach Schichtende", () => {
    expect(werkstattText({ werkstattTermin: { art: "inspektion", fahrzeugId: "FZ-07", zeitpunkt: "nach_schichtende" } })).toBe("Inspektion FZ-07 nach Schichtende");
  });
  it("ohne Feld oder unbekannt → null (Rückfall)", () => {
    expect(werkstattText({})).toBeNull();
    expect(werkstattText(null)).toBeNull();
    expect(werkstattText({ werkstattTermin: { art: "inspektion", zeitpunkt: "x" } })).toBeNull();
  });
});
