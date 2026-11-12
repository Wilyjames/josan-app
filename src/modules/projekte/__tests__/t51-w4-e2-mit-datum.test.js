// T51 W4 · E2 (avec date) — un LN qui porte `bezahltAm` compte AU PAIEMENT : date future → pas encore, même validé.
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, abrufBezahlt } from "../alarmZentrale.js";
import { bau, zeile, pos, HEUTE } from "./_t51w4.js";

describe("T51 W4 · E2 avec date de paiement", () => {
  it("payé le 01.08 (futur) : validé mais pas compté ; payé le 01.06 : compté", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 30 }, bezahltAm: "2026-08-01" }, { mengen: { "01": 20 }, bezahltAm: "2026-06-01" }] });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx);
    expect(lz.abrufe.map((a) => a.gezaehlt)).toEqual([true, true]);
    expect(zeile(lz, "01").bezahlt).toBe(20);
    expect(zeile(lz, "01").restQuote).toBeCloseTo(0.8, 12);
  });
  it("le jour même compte ; sans `heute`, rien ne compte au paiement", () => {
    expect(abrufBezahlt({ bezahltAm: HEUTE, gezaehlt: false }, HEUTE)).toBe(true);
    expect(abrufBezahlt({ bezahltAm: HEUTE, gezaehlt: true }, null)).toBe(false);
  });
});
