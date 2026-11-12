// T51 W4 · E7 — le total du projet est informatif sous AN : aucune cloche « gesamt », une cloche par Los en alarme.
import { describe, it, expect } from "vitest";
import { lvAlarmeTracker } from "../alarmZentrale.js";
import { bau, pos } from "./_t51w4.js";

describe("T51 W4 · gesamt informatif (E7)", () => {
  it("deux Lose, un seul en alarme → les cloches de ce Los seulement, aucune « gesamt »", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 80 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" } });
    projekt.lose.push({ ...projekt.lose[0], id: "los_B", projektNr: "M-2", abrufe: [] });
    const { meldungen, soll } = lvAlarmeTracker([projekt], ctx);
    expect(soll.every((id) => id.startsWith("lv-alarm:pj1:los_A:jetzt:"))).toBe(true);
    expect(soll.length).toBeGreaterThan(0);
    expect(soll.some((id) => /gesamt/.test(id))).toBe(false);
    expect(meldungen.every((m) => ["info", "wichtig", "kritisch"].includes(m.prioritaet))).toBe(true);
  });
  it("les étages : laeuft quand tout est déjà demandé, prognose en info, erschöpft en kritisch", () => {
    const a = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 80 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" },
      nachtraege: [{ ref: "lv:los_A", status: "eingereicht", positionen: [{ nr: "01", menge: 30 }] }] });
    expect(lvAlarmeTracker([a.projekt], a.ctx).soll[0]).toMatch(/:laeuft:/);
    const b = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 50 }, datum: "2026-03-01" }] });
    const mb = lvAlarmeTracker([b.projekt], b.ctx).meldungen;
    expect(mb[0].id).toMatch(/:prognose:/); expect(mb[0].prioritaet).toBe("info");
    const c = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 100 }, datum: "2026-06-30" }], tracker: { beginn: "2026-01-01", ende: "2026-06-30" } });
    const mc = lvAlarmeTracker([c.projekt], c.ctx).meldungen;
    expect(mc[0].id).toMatch(/:jetzt-erschoepft:/); expect(mc[0].prioritaet).toBe("kritisch");
  });
});
