// A.l-refus lot 10 — REVUE-1111 H3 seul (rechteKatalog.js:105) : le standard du catalogue suit la migration 20261111308000.
// Le cas H3 est repris tel quel de audit-flotte-1111/anciens-A41bis-H3.rouge.test.js ; A#41-bis part avec le wagon App.jsx.
import { describe, it, expect } from "vitest";
import { SONDERRECHTE } from "../../lib/rechteKatalog.js";

describe("REVUE-1111 H3 — le défaut du catalogue suit la migration 20261111308000", () => {
  it("sonder.fuehrerschein_pflegen : la Geschäftsführung (chefin) est dans le standard", () => {
    const e = SONDERRECHTE.find((x) => x.recht === "sonder.fuehrerschein_pflegen");
    expect(e.standard).toContain("chefin");
  });
});
