// T51 W4 · E2 (avec date) — un LN qui porte `bezahltAm` compte AU PAIEMENT : date future → pas encore, même validé.
import { describe, it, expect } from "vitest";
import { losAlarmZentrale } from "../alarmZentrale.js";
import { LN_STATUS } from "../tracker.js";
import { bau, zeile, pos, HEUTE } from "./_t51w4.js";

describe("T51 W4 · E2 avec date de paiement", () => {
  it("payé le 01.08 (futur) : validé mais pas compté ; payé le 01.06 : compté", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 30 }, bezahltAm: "2026-08-01" }, { mengen: { "01": 20 }, bezahltAm: "2026-06-01" }] });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx);
    expect(lz.ln.map((x) => x.status)).toEqual([LN_STATUS.RE_OFFEN, LN_STATUS.BEZAHLT]);   // validés tous deux ; le futur reste offen
    expect(zeile(lz, "01").bezahlt).toBe(20);
    expect(zeile(lz, "01").restQuote).toBeCloseTo(0.8, 12);
  });
  it("payé le jour même : compté, même sans validation au LN-Management", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 40 }, bezahltAm: HEUTE, validiert: false }] });
    expect(zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01").bezahlt).toBe(40);
  });
});
