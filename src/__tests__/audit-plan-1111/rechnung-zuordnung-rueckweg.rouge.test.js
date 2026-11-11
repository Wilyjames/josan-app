// AUDIT PLAN 11.11 — F-PLAN-08 (rouge sur la prod 32i @c15b37dde7).
// rechnungInsPlan.js:54-55 — le plan refuse l'écriture, la Zuordnung « revient
// à son état d'avant » par un NOUVEAU `bestaetigen` : sans zeitraum / zr_von /
// zr_bis, et signé de l'acteur courant. L'état d'avant est perdu. Cas inventé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { rechnungZuordnenMitPlan } from "../../modules/ln/rechnungInsPlan.js";

const KEY = "state:rechnungzuordnung";
const k = "02.11-08.11|3";

describe("F-PLAN-08 retour arrière de la Zuordnung quand le plan refuse", () => {
  beforeEach(() => { for (const x of Object.keys(MEM)) delete MEM[x]; setDemo(true); });
  afterEach(() => setDemo(false));
  it("l'état d'avant revient intact (Zeitraum, auteur)", async () => {
    const vorher = { nr: "R1", betrag: 100, bestaetigt: true, manuell: false, von: "A (fiktiv)", ts: "2026-11-02T10:00:00.000Z",
      zeitraum: true, zr_von: "2026-11-01", zr_bis: "2026-11-30" };
    await sSet(KEY, { [k]: vorher });
    await expect(rechnungZuordnenMitPlan({ e: { key: k, bi: 3, title: "Bst Fiktiv", tage: [0] }, nr: "R2", betrag: 200, akteur: "B (fiktiv)" }))
      .rejects.toThrow();   // la semaine n'existe pas : le plan refuse
    const nachher = (await sGet(KEY, {}))[k];
    expect(nachher).toMatchObject({ nr: "R1", betrag: 100, von: "A (fiktiv)", zeitraum: true, zr_von: "2026-11-01", zr_bis: "2026-11-30" });
  });
});
