// T51 W4 · A4 — bord D6 : 40 % de reste pile = Achtung → « beobachten » (prévision couverte).
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, STATUS, HANDLUNG } from "../alarmZentrale.js";
import { bau, zeile, pos } from "./_t51w4.js";

describe("T51 W4 · A4 beobachten", () => {
  it("60 % compté, dernier LN = fin du projet → Achtung, Bedarf 0, beobachten ; marquage ocre", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 60 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" } });
    const z = zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01");
    expect(z.restQuote).toBeCloseTo(0.4, 12);
    expect(z.status).toBe(STATUS.ACHTUNG);
    expect(z.ntBedarf).toBe(0);
    expect(z.handlung).toBe(HANDLUNG.BEOBACHTEN);
    expect(z.ocker.restQuote).toBe(true);
    expect(z.rot.restQuote).toBe(false);
  });
});
