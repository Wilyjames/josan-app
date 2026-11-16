// T51 W4 · Handlungsbedarf — top 3 par score (jetzt > nachfassen > einplanen, puis le moins de reste),
// « Keine kritischen Positionen » sinon ; 4e ligne : la 1re facture RE offen, « +n weitere ».
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, handlungsbedarf } from "../alarmZentrale.js";
import { bau, pos, HEUTE } from "./_t51w4.js";

describe("T51 W4 · Handlungsbedarf", () => {
  it("quatre candidats → les trois meilleurs, dans l'ordre du score", () => {
    const { projekt, ctx } = bau({
      positionen: [pos("01"), pos("02"), pos("03"), pos("04")],
      lns: [{ mengen: { "01": 80, "02": 90, "03": 85, "04": 50 }, datum: "2026-03-01" }],
      nachtraege: [{ ref: "lv:los_A", status: "eingereicht", positionen: [{ nr: "03", menge: 10 }] }],
    });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx);
    const hb = handlungsbedarf(lz, ctx, HEUTE);
    expect(hb.positionen.map((p) => [p.nr, p.badge])).toEqual([["02", "NT beantragen"], ["01", "NT beantragen"], ["03", "NT nachfassen"]]);
  });
  it("rien à faire → « Keine kritischen Positionen » ; pas de facture ouverte → « Keine offenen Rechnungen »", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 10 }, datum: "2026-06-30", bezahltAm: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" } });
    const hb = handlungsbedarf(losAlarmZentrale(projekt.lose[0], projekt, ctx), ctx, HEUTE);
    expect(hb.positionen).toHaveLength(1);
    expect(hb.positionen[0].zeile1).toBe("Keine kritischen Positionen");
    expect(hb.rechnung.zeile1).toBe("Keine offenen Rechnungen");
  });
  it("RE offen (statut LN de tracker.js) : la 1re facture ni payée ni validée, brutto du registre sinon netto × 1,19, « +1 weitere »", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [
      { mengen: { "01": 5 }, bezahltAm: "2026-04-01" },
      { mengen: { "01": 5 }, netto: 1000, datum: "2026-05-02", validiert: false },   // ni payée ni validée → RE offen
      { mengen: { "01": 5 }, bezahltAm: "2026-09-01" },
    ] });
    const hb = handlungsbedarf(losAlarmZentrale(projekt.lose[0], projekt, ctx), ctx, HEUTE);
    expect(hb.rechnung.zeile1).toBe("Rechnung R-2 (LN 2)");
    expect(hb.rechnung.zeile2).toContain("1.190,00");
    expect(hb.rechnung.zeile2).toContain("LN vom 02.05.2026");
    expect(hb.rechnung.zeile2).toContain("+1 weitere");
  });
});
