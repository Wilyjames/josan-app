// T51 W4 · interrupteur AUS — read_from["projekte:nachtrag_tracker"] absent : LvWaechter sonne lvAlarme,
// et le `heute` ajouté au contexte ne change rien à ses cloches (mêmes meldungen, même soll).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lvAlarme } from "../lvLose.js";
import { trackerAn, TRACKER_SCHALTER } from "../alarmZentrale.js";
import { bau, pos, HEUTE } from "./_t51w4.js";

describe("T51 W4 · AUS = cloches identiques", () => {
  it("l'interrupteur (celui de trackerEinstellungen.js, W6) est AUS par défaut", () => {
    expect(TRACKER_SCHALTER).toBe("projekte:nachtrag_tracker");
    expect(trackerAn()).toBe(false);
  });
  it("lvAlarme avec et sans `heute` : la même sortie", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01"), pos("02")], lns: [{ mengen: { "01": 80, "02": 100 } }] });
    const ohne = { ...ctx }; delete ohne.heute;
    const avant = lvAlarme([projekt], ohne), apres = lvAlarme([projekt], { ...ohne, heute: HEUTE });
    expect(avant.soll.length).toBeGreaterThan(0);
    expect(apres).toEqual(avant);
  });
  it("LvWaechter : lvAlarmeTracker seulement sous trackerAn(), sinon lvAlarme", () => {
    const w = readFileSync(new URL("../components/LvWaechter.jsx", import.meta.url), "utf8");
    expect(w).toContain("const an = trackerAn(), { meldungen, soll } = (an ? lvAlarmeTracker : lvAlarme)(q.data.projekte,");
    expect(w).toContain("trackerAn: an,");   // W6 : lvAlarme garde son seuil AUS
    expect(w.match(/lvAlarmeTracker/g)).toHaveLength(2);   // l'import et l'appel gardé
  });
});
