// ============================================================
//  08.11.2026 · MA-DESIGN (A1) — la ligne « Leistungsnachweise offen » (DÉCIDÉ A, vaut en prod) :
//  le LN refusé en tête (geste à faire), puis les autres du plus récent au plus ancien ; le motif du refus dit.
//  Mutants tués : tri du plus ancien (lnFehlt[0] d'avant) ; refus non remonté ; motif tu.
// ============================================================
import { describe, it, expect } from "vitest";
import { heuteBasis, lnReihenfolge } from "../heuteBasis.js";

const LN = [
  { baustelle: "BS-014 · Nordring · Gleis 3", datum: "2026-10-29", status: "angefordert" },
  { baustelle: "BS-014 · Nordring · Gleis 3", datum: "2026-10-30", status: "angefordert" },
  { baustelle: "BS-014 · Nordring · Gleis 3", datum: "2026-11-06", status: "abgelehnt", motiv: "Unterschrift fehlt" },
];

describe("Heute · ligne LN", () => {
  it("le refusé d'abord, puis du plus récent au plus ancien", () => {
    expect(lnReihenfolge(LN).map((x) => x.datum)).toEqual(["2026-11-06", "2026-10-30", "2026-10-29"]);
    const zwei = [{ datum: "2026-10-29", status: "angefordert" }, { datum: "2026-10-30", status: "abgelehnt" }, { datum: "2026-11-02", status: "angefordert" }];
    expect(lnReihenfolge(zwei).map((x) => x.datum)).toEqual(["2026-10-30", "2026-11-02", "2026-10-29"]);
  });
  it("« BS-014 · Fr., 06.11. abgelehnt: Unterschrift fehlt · +2 weitere »", () => {
    const z = heuteBasis({ lnFehlt: LN }).find((x) => x.id === "ln");
    expect(z.verb).toBe("Leistungsnachweise offen");
    expect(z.zahl).toBe(3);
    expect(z.sub).toBe("BS-014 · Fr., 06.11. abgelehnt: Unterschrift fehlt · +2 weitere");
    expect(z.due).toBe("überfällig");
  });
});
