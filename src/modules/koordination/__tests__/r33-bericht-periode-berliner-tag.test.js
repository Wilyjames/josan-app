// R3.3 · Koordination — berichtPeriode ordnet Altberichte ohne `datum` nach
// dem BERLINER Tag ihres createdAt ein, nicht nach dem UTC-Tag.
import { describe, it, expect } from "vitest";
import { berichtPeriode } from "../logic.js";

describe("R3.3 — berichtPeriode, Altdaten", () => {
  it("ein Altbericht von Montag 00:30 Berlin gehört zum Montag und zur KW 44", () => {
    // Montag 26.10.2026, 00:30 in Berlin = Sonntag 25.10., 23:30 UTC.
    const p = berichtPeriode({ periode: "tag", createdAt: "2026-10-25T23:30:00.000Z" });
    expect(p.datum).toBe("2026-10-26");
    expect(p.zeitraum).toBe("26.10.2026");
    const w = berichtPeriode({ createdAt: "2026-10-25T23:30:00.000Z" });
    expect(w.zeitraum).toMatch(/^KW 44 /);
    // Ein ausdrückliches `datum` bleibt unverändert maßgeblich.
    expect(berichtPeriode({ periode: "tag", datum: "2026-10-25", createdAt: "2026-10-25T23:30:00.000Z" }).datum).toBe("2026-10-25");
  });
});
