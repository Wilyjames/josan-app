// AUDIT-KOSTEN K18 — toutes les portes humaines de la Zuordnung respectent le mois clos :
// poser (1re pose comprise), poser sur plusieurs cibles, lever, libérer une proposition ;
// et un Beleg direct du Postfach se juge à son Einsatzzeitraum. Un mois ouvert reste libre.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { lnManagementRepository as L } from "../../modules/ln/managementRepository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";

const ZU = "state:tankbelegzuordnung";
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false);
  await sSet("state:fuelreq", {
    anfragen: [
      { id: "a9", maId: "ma-test", name: "Test", status: "abgeschlossen", betragFreigegeben: 100, createdAt: "2026-09-10T07:00:00Z", schichtInfo: { baustelle: "BS-Nord", datum: "2026-09-10" } },
      { id: "a10", maId: "ma-test", name: "Test", status: "abgeschlossen", betragFreigegeben: 60, createdAt: "2026-10-10T07:00:00Z", schichtInfo: { baustelle: "BS-Nord", datum: "2026-10-10" } }],
    transaktionen: [{ id: "t9", anfrageId: "a9", betrag: 100 }, { id: "t10", anfrageId: "a10", betrag: 60 }],
    belege: [
      { id: "b9", transaktionId: "t9", status: "geprueft", belegBetrag: 100 },
      { id: "b10", transaktionId: "t10", status: "geprueft", belegBetrag: 60 },
      { id: "bd", transaktionId: null, direkt: true, status: "eingereicht", belegBetrag: 30, von: "2026-09-03", bis: "2026-09-05", createdAt: "2026-10-20T08:00:00Z" }],
    bewegungen: [] });
  await sSet(ZU, {
    b9: { baustelleKey: "2026-09-08|0", baustelle: "BS-Nord", von: "LN", ts: "2026-09-12T10:00:00Z" },
    b10: { baustelleKey: "2026-10-05|0", baustelle: "BS-Nord", von: "Auto", automatisch: true, status: "vorschlag", ts: "2026-10-12T10:00:00Z" } });
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === "2026-09");
});
afterEach(() => vi.restoreAllMocks());
const zu = async () => sGet(ZU, {});

describe("K18 — toutes les portes de la Zuordnung", () => {
  it("septembre clos : plusieurs cibles et levée refusées, rien ne bouge", async () => {
    const vorher = await zu();
    await expect(L.tankbelegMehrfachZuordnen({ belegId: "b9", ziele: [{ baustelleKey: "k1", baustelle: "BS-Sued" }, { baustelleKey: "k2", baustelle: "BS-West" }], note: "x", akteur: "LN" })).rejects.toThrow(/2026-09/);
    await expect(L.tankbelegAufheben({ belegId: "b9", akteur: "LN", baustelle: "BS-Nord", grund: "falsch" })).rejects.toThrow(/2026-09/);
    expect(await zu()).toEqual(vorher);
  });
  it("Beleg direct dont l'Einsatzzeitraum est en septembre clos : 1re pose refusée", async () => {
    await expect(L.tankbelegZuordnen({ belegId: "bd", baustelleKey: "k1", baustelle: "BS-Sued", note: "", akteur: "LN" })).rejects.toThrow(/2026-09/);
    expect((await zu()).bd).toBeUndefined();
  });
  it("octobre ouvert : libérer la proposition, réattribuer et lever restent possibles", async () => {
    await L.tankbelegZuordnungFreigeben({ belegId: "b10", akteur: "LN" });
    expect((await zu()).b10.status).toBe("freigegeben");
    await L.tankbelegZuordnen({ belegId: "b10", baustelleKey: "k1", baustelle: "BS-Sued", note: "", akteur: "LN" });
    expect((await zu()).b10.baustelle).toBe("BS-Sued");
    await L.tankbelegAufheben({ belegId: "b10", akteur: "LN", baustelle: "BS-Sued", grund: "doch nicht" });
    expect((await zu()).b10).toBeUndefined();
  });
  it("libérer une proposition dans un mois clos est refusé", async () => {
    vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === "2026-10");
    await expect(L.tankbelegZuordnungFreigeben({ belegId: "b10", akteur: "LN" })).rejects.toThrow(/2026-10/);
    expect((await zu()).b10.status).toBe("vorschlag");
  });
});
