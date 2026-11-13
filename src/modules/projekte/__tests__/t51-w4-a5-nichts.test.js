// T51 W4 · A5 — au-dessus de la Warn-Schwelle, prévision couverte → « – » ; sans Menge gesamt → hors de la liste (E17).
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, STATUS, HANDLUNG } from "../alarmZentrale.js";
import { bau, zeile, pos } from "./_t51w4.js";

describe("T51 W4 · A5 nichts", () => {
  it("41 % de reste → OK, Handlung –, aucun marquage", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01"), pos("02", 0)], lns: [{ mengen: { "01": 59 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" } });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx), z = zeile(lz, "01");
    expect(z.status).toBe(STATUS.OK);
    expect(z.handlung).toBe(HANDLUNG.NICHTS);
    expect(z.ocker.restQuote || z.rot.restQuote).toBe(false);
    expect(zeile(lz, "02")).toBeUndefined();   // E17 : sans quantité, hors de la liste
    expect(lz.ohneMenge).toEqual(["02"]);
  });
});
