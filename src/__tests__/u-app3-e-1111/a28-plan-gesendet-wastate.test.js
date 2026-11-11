// Wagon e · point 5 — A#28 (CORRIGÉE-SANS-BANC) : « Plan an alle senden » ne cochait jamais « Plan gesendet ».
// Garde : après l'envoi, waState porte wKey(semaine, nom) pour chaque homme servi, à l'heure de l'envoi.
import { describe, it, expect } from "vitest";
import { planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const WEEK = { tag: "09.11-15.11.26", monday: "2026-11-09", blocks: [] };
const EINS = [
  { id: "09.11-15.11.26_0_2_0", name: "P-A28 Anna", maId: "ma-a", block: 0, tag: 2, pi: 0, baustelle: "B1", weekTag: WEEK.tag },
  { id: "09.11-15.11.26_0_2_1", name: "P-A28 Bernd", maId: "ma-b", block: 0, tag: 2, pi: 1, baustelle: "B1", weekTag: WEEK.tag },
];
const STAMM = { mitarbeiter: [{ id: "ma-a", name: "P-A28 Anna" }, { id: "ma-b", name: "P-A28 Bernd" }] };

describe("A#28 · « Plan an alle senden » coche « Plan gesendet »", () => {
  it("chaque homme servi reçoit sa marque dans waState", async () => {
    let ws = {};
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
      waState: {}, antraege: [], freigaben: null, statusMap: new Map(),
      setMsgs: (f) => f([]), setWaState: (f) => { ws = f(ws); }, toast: () => {},
      bestaetigen: async () => true, meldeAlle: async (l) => l, kopieSchreiben: async () => null });
    expect(r).not.toBe(false);
    for (const n of ["P-A28 Anna", "P-A28 Bernd"]) expect(ws[wKey(WEEK.tag, n)], n).toMatch(/^\d{4}-\d\d-\d\dT/);
  });
});
