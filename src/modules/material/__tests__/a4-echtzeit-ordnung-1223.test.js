// A4 · 23.12.2026 — « Echtzeit-Übersicht » : ce qui est dehors aujourd'hui vient avant le plan de janvier.
import { describe, it, expect } from "vitest";
import { echtzeitOrdnen, ECHTZEIT_PLAN } from "../echtzeitOrdnung.js";
const z = (material, datum, plan) => ({ material, datum, letzteBewegung: plan ? ECHTZEIT_PLAN : "Ausgabe" });
describe("echtzeitOrdnen", () => {
  it("Wirkliches zuerst, dann der nächste geplante Tag, dann Vergangenes; nichts fehlt", () => {
    const ein = [z("P-Jan", "2027-01-08T00:00:00Z", 1), z("P-morgen", "2026-12-24T00:00:00Z", 1), z("Lager", "2026-12-21T10:00:00Z"), z("ohneDatum", null), z("draussen", "2026-12-22T10:00:00Z"), z("P-alt", "2026-12-01T00:00:00Z", 1), z("P-heute", "2026-12-22T23:00:00Z", 1)];
    expect(echtzeitOrdnen(ein, "2026-12-23").map((r) => r.material)).toEqual(["draussen", "Lager", "ohneDatum", "P-heute", "P-morgen", "P-Jan", "P-alt"]);
  });
});
