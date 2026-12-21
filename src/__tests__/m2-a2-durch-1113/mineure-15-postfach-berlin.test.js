// M2.a2-durch (13.11) — FAUTE-A2-partiels-15 (mineure) : le Postfach rangeait
// par mois sur le jour UTC d'un horodatage. Un dépôt du 01.11 à 00:30 (Berlin)
// tombait dans « 10.2026 ». La maison prend le jour de Berlin (dates.js berlinTag).
import { describe, it, expect } from "vitest";
import { postfach, quelleOk, dringlichkeit, DRINGLICHKEIT } from "../../modules/gemeinsam/postfachLogik.js";

describe("FAUTE-A2-partiels-15 · Postfach au jour de Berlin", () => {
  it("01.11 à 00:30 Berlin (31.10 23:30 UTC) se range en 2026-11", () => {
    const r = postfach([quelleOk("q", [{ id: "a", titel: "x", datum: "2026-10-31T23:30:00Z" }])], { heuteIso: "2026-11-13" });
    expect(r.nachZeitraum.map((z) => z.monat)).toEqual(["2026-11"]);
  });
  it("un jour sans heure reste ce jour", () => {
    const r = postfach([quelleOk("q", [{ id: "b", titel: "y", datum: "2026-10-31" }])], { heuteIso: "2026-11-13" });
    expect(r.nachZeitraum.map((z) => z.monat)).toEqual(["2026-10"]);
  });
  it("la Frist d'un jour simple ne change pas d'urgence", () => {
    expect(dringlichkeit("2026-11-13", "2026-11-13")).toBe(DRINGLICHKEIT.HEUTE);
    expect(dringlichkeit("2026-11-12", "2026-11-13")).toBe(DRINGLICHKEIT.UEBERFAELLIG);
  });
});
