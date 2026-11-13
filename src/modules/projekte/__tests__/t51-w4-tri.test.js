// T51 W4 · tri — les positions par % Rest croissant ; à égalité, l'ordre du LV ; un bloc par Los, sans classement entre Lose.
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, alarmZentrale } from "../alarmZentrale.js";
import { bau, pos } from "./_t51w4.js";

describe("T51 W4 · tri", () => {
  it("% Rest croissant, égalités dans l'ordre du LV", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01"), pos("02"), pos("03"), pos("04")], lns: [{ mengen: { "01": 10, "02": 90, "03": 50, "04": 90 } }] });
    expect(losAlarmZentrale(projekt.lose[0], projekt, ctx).zeilen.map((z) => z.nr)).toEqual(["02", "04", "03", "01"]);
  });
  it("deux Lose → deux blocs dans l'ordre du projet, même si le second est pire", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 10 } }] });
    projekt.lose.push({ ...projekt.lose[0], id: "los_B", projektNr: "M-2", abrufe: [] });
    expect(alarmZentrale(projekt, ctx).map((l) => l.id)).toEqual(["los_A", "los_B"]);
  });
});
