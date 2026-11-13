// T51 W4 · F8 (M1, 12.11 ; audit ba-13) — un NT du Los encore « in Prüfung » : la position en alarme ne dit plus
// « ➜ NT jetzt beantragen » mais « NT läuft – nachfassen » ; la cloche passe à l'étage « laeuft ». Rouge avant, vert après.
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, lvAlarmeTracker, handlungsbedarf, ntInPruefung, HANDLUNG } from "../alarmZentrale.js";
import { bau, zeile, pos } from "./_t51w4.js";

const nt = (status, menge, ref = "lv:los_A") => ({ id: `n-${status}`, ref, status, positionen: [{ nr: "01", menge }] });
describe("T51 W4 · F8 NT in Prüfung", () => {
  it("Alarm + NT in Prüfung → nachfassen, « in Prüfung » dans le Handlungsbedarf, cloche « laeuft »", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 80 } }], nachtraege: [nt("pruefung", 30)] });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx), z = zeile(lz, "01");
    expect(z.ntBeantragt).toBe(0);           // le registre du tableur : Entwurf (trackerStatus)
    expect(z.ntInPruefung).toBe(30);
    expect(z.handlung).toBe(HANDLUNG.NACHFASSEN);
    expect(handlungsbedarf(lz).positionen[0]).toMatchObject({ badge: "NT nachfassen" });
    expect(handlungsbedarf(lz).positionen[0].zeile2).toContain("NT 30 in Prüfung");
    expect(lvAlarmeTracker([projekt], ctx).soll[0]).toMatch(/:laeuft:/);
  });
  it("erfasst (brouillon), abgelehnt, storniert, un autre Los : rien — « jetzt beantragen » reste", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 80 } }],
      nachtraege: [nt("erfasst", 30), nt("abgelehnt", 30), nt("storniert", 30), nt("pruefung", 30, "lv:los_B")] });
    expect(zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01").handlung).toBe(HANDLUNG.JETZT);
    expect(ntInPruefung("los_A", ctx.nachtraege)).toEqual({});
  });
  it("hors alarme, un NT in Prüfung ne change pas la Handlung", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 10 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" }, nachtraege: [nt("pruefung", 30)] });
    expect(zeile(losAlarmZentrale(projekt.lose[0], projekt, ctx), "01").handlung).toBe(HANDLUNG.NICHTS);
  });
});
