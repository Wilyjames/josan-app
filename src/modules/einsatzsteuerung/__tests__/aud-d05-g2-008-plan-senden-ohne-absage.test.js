// ============================================================
//  AUD-D05-G2-008 (04.11.2026, suite) — « PLAN SENDEN » NE VISE PLUS UN REFUS.
//  Constat (g2) : « 6 eingeplante Mitarbeiter erhalten eine App-Mitteilung »
//  incluait m03, qui avait REFUSÉ sa Schicht avec motif (conf2 « abgelehnt »).
//  (Les absences accordées sont tenues par aud-d05-g2-008 d'avant / abwesenheitsLeser.)
//   ① un refus (statusMap) sort de la liste, du texte et des cloches ;
//   ② sans statusMap, la porte relit conf2 ; une lecture ratée n'enlève personne ;
//   ③ le Wochenplan passe best.statusMap.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { planAnAlleSenden, abgelehntLeser } from "../planSenden.js";

const WEEK = { tag: "02.11-08.11.26", monday: "2026-11-02", blocks: [] };
const EINS = [
  { id: "02.11-08.11.26_0_2_0", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 2, baustelle: "B1", weekTag: WEEK.tag },
  { id: "02.11-08.11.26_0_2_1", name: "Bernd Beispiel", maId: "ma-bernd", block: 0, tag: 2, baustelle: "B1", weekTag: WEEK.tag },
];
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" }] };

describe("AUD-D05-G2-008 — Plan senden sans les refus", () => {
  it("① le refus sort de la boîte, des Mitteilungen et des cloches", async () => {
    let text = "", details = "", msgs = [], glocken = [];
    const statusMap = new Map([["02.11-08.11.26_0_2_1", { st: "abgelehnt", motiv: "krank" }]]);
    const r = await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [], eins: EINS,
      setMsgs: (f) => { msgs = f([]); }, setWaState: () => {}, toast: () => {}, antraege: [], freigaben: null, statusMap,
      bestaetigen: async (o) => { text = o.text; details = o.details; return true; }, meldeAlle: async (l) => { glocken = l; return l; } });
    expect(r).toBe(true);
    expect(text).toMatch(/^1 /);
    expect(details).toBe("Anna Muster");
    expect(msgs.map((m) => m.name)).toEqual(["Anna Muster"]);
    expect(JSON.stringify(glocken)).not.toContain("ma-bernd");
  });
  it("② relecture de conf2 ; lecture ratée → personne n'est enlevé", async () => {
    const ok = await abgelehntLeser({ week: WEEK, lesen: async () => ({ conf: {}, conf2: {} }) });
    expect(ok(EINS[1])).toBe(false);
    const kaputt = await abgelehntLeser({ week: WEEK, lesen: async () => { throw new Error("netz"); } });
    expect(kaputt(EINS[1])).toBe(false);
    const m = await abgelehntLeser({ week: WEEK, statusMap: new Map([[EINS[1].id, { st: "abgelehnt" }]]) });
    expect([m(EINS[0]), m(EINS[1])]).toEqual([false, true]);
  });
  it("③ le Wochenplan passe best.statusMap", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("eins,setMsgs,setWaState,toast,statusMap:best.statusMap});");
  });
});
