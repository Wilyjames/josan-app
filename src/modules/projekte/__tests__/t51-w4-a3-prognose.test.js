// T51 W4 · A3 — Prognose : NT-Bedarf bis Projektende > 0 sans alarme → « Prognose: NT einplanen » ;
// 0 LN payé → la prévision est neutralisée (pas de Verbrauch, pas de date, pas de Bedarf).
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, STATUS, HANDLUNG } from "../alarmZentrale.js";
import { bau, zeile, pos } from "./_t51w4.js";

describe("T51 W4 · A3 Prognose", () => {
  it("50 % consommés en 2 mois sur un projet de 12 mois → OK mais NT einplanen", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 50 }, datum: "2026-03-01" }] });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx), z = zeile(lz, "01");
    expect(lz.letzterBezahlt).toBe("2026-03-01");
    expect(z.status).toBe(STATUS.OK);
    expect(z.verbrauch).toBeGreaterThan(25);
    expect(z.ntBedarf).toBeGreaterThan(0);
    expect(z.handlung).toBe(HANDLUNG.EINPLANEN);
  });
  it("aucun LN payé → Verbrauch 0, Reichweite / Erschöpft vides, Bedarf 0, Handlung –", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 50 }, validiert: false }] });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx), z = zeile(lz, "01");
    expect(lz.monateAbStart).toBe(0);
    expect(z).toMatchObject({ verbrauch: 0, reichweite: null, erschoepft: null, ntBedarf: 0, restQuote: 1, handlung: HANDLUNG.NICHTS });
  });
});
