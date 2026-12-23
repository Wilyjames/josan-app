// revue 11.11 (ketten H-5) : « abwesenheit_belegt » ne compte pas un Antrag refusé, retiré ou effacé.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { lageLesen } from "../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../lib/ketten/abwesenheit.js";

const K = { kette: KETTE_ABWESENHEIT, kontext: { abwesender: "Karim Muster", datum: "2026-10-02" } };
const antrag = (status, extra = {}) => ({ id: "a-" + status, name: "Karim Muster", von: "2026-10-01", bis: "2026-10-03", status, ...extra });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => setDemo(false));

describe("lageLesen · abwesenheit_belegt", () => {
  for (const st of ["abgelehnt", "storniert"]) {
    it(`un Antrag « ${st} » ne belegt pas l'absence`, async () => {
      await sSet("state:antraege", [antrag(st)]);
      expect((await lageLesen(K)).abwesenheit_belegt).toBe(false);
    });
  }
  it("un Antrag effacé non plus", async () => {
    await sSet("state:antraege", [antrag("genehmigt", { deletedAt: "2026-09-30T10:00:00Z" })]);
    expect((await lageLesen(K)).abwesenheit_belegt).toBe(false);
  });
  it("témoins : genehmigt et eingereicht la belegent", async () => {
    await sSet("state:antraege", [antrag("genehmigt")]);
    expect((await lageLesen(K)).abwesenheit_belegt).toBe(true);
    await sSet("state:antraege", [antrag("eingereicht")]);
    expect((await lageLesen(K)).abwesenheit_belegt).toBe(true);
  });
  it("23.12 : partie avant ce jour, sans Antrag : belegt ; le jour même, plus tard ou une fiche revenue : non", async () => {
    const sd = (datum, mitarbeiter = []) => sSet("app:stammdaten", { mitarbeiter, austritte: { m1: { name: "Karim Muster", datum } } });
    await sd("2026-10-01"); expect((await lageLesen(K)).abwesenheit_belegt).toBe(true);
    for (const d of ["2026-10-02", "2026-10-05"]) { await sd(d); expect((await lageLesen(K)).abwesenheit_belegt).toBe(false); }
    await sd("2026-10-01", [{ id: "m9", name: "Karim Muster" }]); expect((await lageLesen(K)).abwesenheit_belegt).toBe(false);
  });
});
