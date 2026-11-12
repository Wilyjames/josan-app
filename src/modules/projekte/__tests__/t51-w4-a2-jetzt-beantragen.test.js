// T51 W4 · A2 — Alarm sans NT en cours → « ➜ NT jetzt beantragen », NT-Vorschlag = ⌈Gesamt × Ziel − Rest⌉.
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, STATUS, HANDLUNG } from "../alarmZentrale.js";
import { bau, zeile, pos } from "./_t51w4.js";

describe("T51 W4 · A2 jetzt beantragen", () => {
  it("80 % compté → Alarm, jetzt beantragen, Vorschlag 30 (50 % de 100 − 20)", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 80 } }] });
    const z = zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01");
    expect(z.status).toBe(STATUS.ALARM);
    expect(z.handlung).toBe(HANDLUNG.JETZT);
    expect(z.ntVorschlag).toBe(30);
    expect(z.rot.ntVorschlag).toBe(true);
  });
  it("un NT abgelehnt ne compte pas comme en cours", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 80 } }], nachtraege: [{ ref: "lv:los_A", status: "abgelehnt", positionen: [{ nr: "01", menge: 30 }] }] });
    expect(zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01").handlung).toBe(HANDLUNG.JETZT);
  });
});
