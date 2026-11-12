// T51 W4 · E2 (sans date) — un LN sans `bezahltAm` compte à la VALIDATION (la règle de l'app, gezaehlt).
import { describe, it, expect } from "vitest";
import { losAlarmZentrale } from "../alarmZentrale.js";
import { bau, zeile, pos } from "./_t51w4.js";

describe("T51 W4 · E2 sans date de paiement", () => {
  it("validé → compté ; non validé → pas compté ; sans facture → pas compté", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 30 } }, { mengen: { "01": 20 }, validiert: false }, { mengen: { "01": 7 }, rechnungNr: null }] });
    const z = zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01");
    expect(z.bezahlt).toBe(30);
    expect(z.restQuote).toBeCloseTo(0.7, 12);
  });
});
