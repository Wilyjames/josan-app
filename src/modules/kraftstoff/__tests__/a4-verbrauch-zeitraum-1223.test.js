// A4 · 23.12.2026 — « Tatsächlicher Verbrauch » : la période (premier et dernier Tankbeleg), et des litres dits « geschätzt ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { echterVerbrauch } from "../logic.js";
const S = { anfragen: [1, 2, 3].map((i) => ({ id: `a${i}`, fahrzeugId: "f" })), transaktionen: [1, 2, 3].map((i) => ({ id: `t${i}`, anfrageId: `a${i}` })),
  belege: [[1, 1000, "2026-12-01"], [2, 1500, "2026-12-09"], [3, 1900, "2026-12-18"]].map(([i, kmStand, t]) => ({ id: `b${i}`, transaktionId: `t${i}`, belegBetrag: 40, kmStand, createdAt: `${t}T10:00:00Z` })) };
describe("Tatsächlicher Verbrauch", () => {
  it("jede Strecke kennt den Tag ihres Anfangs und ihres Endes", () => {
    expect(echterVerbrauch(S, { preisEurL: 2 })[0].strecken.map((s) => [s.datumVon.slice(0, 10), s.datum.slice(0, 10)])).toEqual([["2026-12-01", "2026-12-09"], ["2026-12-09", "2026-12-18"]]);
  });
  it("der Schirm nennt die Liter geschätzt und zeigt den Zeitraum", () => {
    const q = readFileSync("src/modules/kraftstoff/components/LeitstandBelege.jsx", "utf8");
    expect(q).toMatch(/Liter: geschätzt, Belegbetrag geteilt durch den eingestellten Literpreis/); expect(q).toMatch(/zeitraumText\(z\.strecken\)/); expect(q).not.toMatch(/getankte Liter/);
  });
});
