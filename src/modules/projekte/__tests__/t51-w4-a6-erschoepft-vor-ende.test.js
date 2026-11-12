// T51 W4 · A6 — « Erschöpft voraussichtl. » avant la fin du projet → marqué rouge ; 0 % de reste → « Erschöpft – NT ».
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, STATUS, HANDLUNG } from "../alarmZentrale.js";
import { bau, zeile, pos } from "./_t51w4.js";

describe("T51 W4 · A6 erschöpft vor Ende", () => {
  it("70 % en 2 mois → la date d'épuisement tombe avant le 31.12 → rouge", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 70 }, datum: "2026-03-01" }] });
    const z = zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01");
    expect(z.erschoepft > "2026-03-01" && z.erschoepft < "2026-12-31").toBe(true);
    expect(z.rot.erschoepft).toBe(true);
  });
  it("tout consommé → Erschöpft – NT, jetzt beantragen", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 100 }, datum: "2026-03-01" }] });
    const z = zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01");
    expect(z.status).toBe(STATUS.ERSCHOEPFT);
    expect(z.handlung).toBe(HANDLUNG.JETZT);
    expect(z.ntVorschlag).toBe(50);
  });
});
