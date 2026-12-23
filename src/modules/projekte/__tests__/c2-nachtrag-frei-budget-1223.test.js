// 23.12.2026 — Ein genehmigter Nachtrag ohne Position erhöht auch das Budget des Loses. Erfundene Daten.
import { describe, expect, it } from "vitest";
import { registerAusNachtraegen, trackerStand } from "../trackerDaten.js";

const projekt = { id: "p1", titel: "Probe", kunde: "K", anrs: ["A-1"], zeitraum: { von: "2026-12-21", bis: "2027-01-31" },
  lose: [{ id: "l1", projektNr: "P-1", positionen: [{ nr: "01", kurztext: "Posten", einheit: "h", preis: 10, mengeLV: 100 }], abrufe: [] }] };
const nt = (mehr) => ({ id: "n1", projektId: "p1", nr: "N-001", ref: "lv:l1", status: "genehmigt", betrag: 284, menge: 8, ...mehr });
const budget = (n) => trackerStand(projekt, { reg: [], zuordnung: {}, nachtraege: n }, { heute: "2026-12-23" }).lose[0].kpi.budget;

describe("Budget des Loses", () => {
  it("genehmigt ohne Position : + Betrag ; nicht genehmigt : nichts", () => {
    expect(budget([])).toBe(1000); expect(budget([nt()])).toBe(1284);
    expect(budget([nt({ status: "eingereicht" })])).toBe(1000); expect(budget([nt({ status: "abgelehnt" })])).toBe(1000);
  });
  it("mit Position : Preis × genehmigte Menge, nie zusätzlich der Betrag", () => {
    expect(budget([nt({ positionen: [{ nr: "01", menge: 5, mengeGenehmigt: 5, preis: 10 }], betrag: 50 })])).toBe(1050);
    expect(registerAusNachtraegen([nt({ positionen: [{ nr: "01", menge: 5 }] })], "p1")).toHaveLength(1);
  });
});
