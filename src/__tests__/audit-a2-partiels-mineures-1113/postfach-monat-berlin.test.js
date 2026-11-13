// FAUTE-A2-partiels-15 (audit 13.11, mineure) — le Postfach range par mois de BERLIN. Monde inventé.
import { describe, it, expect } from "vitest";
import { postfach, quelleOk } from "../../modules/gemeinsam/postfachLogik.js";

const monate = (datum) => postfach([quelleOk("q", [{ id: "a", titel: "T", datum }])], { heuteIso: "2026-11-13" }).nachZeitraum.map((z) => z.monat);

describe("FAUTE-A2-partiels-15 · Postfach : le mois est celui de Berlin", () => {
  it("un dépôt du 01.11 à 00:30 à Berlin (31.10 23:30 UTC) est rangé en novembre", () => {
    expect(monate("2026-10-31T23:30:00Z")).toEqual(["2026-11"]);
  });
  it("été : 01.07 à 01:30 à Berlin (30.06 23:30 UTC) → juillet", () => {
    expect(monate("2026-06-30T23:30:00.000Z")).toEqual(["2026-07"]);
  });
  it("témoins : une date seule, un horodatage de milieu de mois, sans date", () => {
    expect(monate("2026-10-31")).toEqual(["2026-10"]);
    expect(monate("2026-10-15T10:00:00Z")).toEqual(["2026-10"]);
    expect(monate(null)).toEqual(["ohne Datum"]);
  });
});
