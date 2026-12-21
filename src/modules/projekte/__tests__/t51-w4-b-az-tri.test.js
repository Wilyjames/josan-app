// T51 W4 · B-AZ-TRI (E17, M1) — une position SANS quantité (Menge gesamt 0 ou vide) est exclue du tri de
// l'Alarm-Zentrale et du Handlungsbedarf : elle ne passe plus devant les vraies alarmes à « 0 % ».
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, handlungsbedarf, statusAus, STATUS } from "../alarmZentrale.js";
import { bau, pos, HEUTE } from "./_t51w4.js";

describe("T51 W4 · B-AZ-TRI (E17)", () => {
  const { projekt, ctx } = bau({ positionen: [pos("01"), pos("02", 0), { ...pos("03"), mengeLV: "" }, pos("04")], lns: [{ mengen: { "01": 80, "04": 50 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" } });
  const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx);
  it("les positions 0 / vide sont hors du tri ; les vraies alarmes restent en tête", () => {
    expect(lz.zeilen.map((z) => z.nr)).toEqual(["01", "04"]);
    expect(lz.ohneMenge).toEqual(["02", "03"]);
  });
  it("le Handlungsbedarf ne les cite pas", () => {
    const hb = handlungsbedarf(lz, ctx, HEUTE);
    expect(hb.positionen.map((p) => p.nr)).toEqual(["01"]);
  });
  it("le statut d'une base nulle reste « – » (§4.1)", () => {
    expect(statusAus(0, 0, { alarm: 0.25, warn: 0.4 })).toBe(STATUS.STRICH);
  });
});
