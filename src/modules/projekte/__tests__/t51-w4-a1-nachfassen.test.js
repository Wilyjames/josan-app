// T51 W4 · A1 — Alarm (bord D5 : 25 % de reste = alarme) et un NT déposé → « NT läuft – nachfassen ».
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, STATUS, HANDLUNG } from "../alarmZentrale.js";
import { bau, zeile } from "./_t51w4.js";

const nt = (status, menge) => ({ id: "nt1", ref: "lv:los_A", status, positionen: [{ nr: "01", menge }] });
describe("T51 W4 · A1 nachfassen", () => {
  it("25 % de reste pile = Alarm ; un NT eingereicht → nachfassen, avec la Menge beantragt", () => {
    const { projekt, ctx } = bau({ positionen: [{ nr: "01", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100 }], lns: [{ mengen: { "01": 75 } }], nachtraege: [nt("eingereicht", 20)] });
    const z = zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01");
    expect(z.restQuote).toBe(0.25);
    expect(z.status).toBe(STATUS.ALARM);
    expect(z.ntBeantragt).toBe(20);
    expect(z.handlung).toBe(HANDLUNG.NACHFASSEN);
  });
  it("26 % de reste = Achtung, pas d'alarme ; un NT genehmigt n'est plus « offen »", () => {
    const { projekt, ctx } = bau({ positionen: [{ nr: "01", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100 }], lns: [{ mengen: { "01": 74 } }], nachtraege: [nt("eingereicht", 5)] });
    const z = zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01");
    expect(z.status).toBe(STATUS.ACHTUNG);
    expect(z.ntBeantragt).toBe(5);
    expect(z.handlung).not.toBe(HANDLUNG.NACHFASSEN);
  });
});
