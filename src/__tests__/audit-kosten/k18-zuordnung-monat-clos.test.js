// AUDIT-KOSTEN K18 — LN tankbelegZuordnen / tankbelegAufheben / tankbelegMehrfachZuordnen
// (ln/managementRepository.js:1162-1260) n'ont aucune garde de mois : réattribuer le Tankbeleg
// d'une Anfrage de septembre (mois clos) déplace son coût de BS-Nord à BS-Sued dans septembre.
// Décision 33 : « un mois clos ne bouge jamais » ; le module Kraftstoff garde pourtant chacune de
// ses portes d'argent par monatsTor(monatDerAnfrage).
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { lnManagementRepository as managementRepository } from "../../modules/ln/managementRepository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { kostenAusKraftstoff } from "../../modules/statistik/sammler.js";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false);
  await sSet("state:fuelreq", {
    anfragen: [{ id: "a1", maId: "ma-test", name: "Test", status: "abgeschlossen", betragFreigegeben: 100, createdAt: "2026-09-10T07:00:00Z", schichtInfo: { baustelle: "BS-Nord", datum: "2026-09-10" } }],
    transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 100 }],
    belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 100, geprueftAm: "2026-09-12T10:00:00Z" }],
    bewegungen: [] });
  await sSet("state:tankbelegzuordnung", { b1: { baustelleKey: "2026-09-08|0", baustelle: "BS-Nord", von: "LN", ts: "2026-09-12T10:00:00Z" } });
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => m === "2026-09");
});
afterEach(() => vi.restoreAllMocks());

const jeBaustelle = async () => {
  const pos = kostenAusKraftstoff(await sGet("state:fuelreq", {}), { tankbelegZuordnung: await sGet("state:tankbelegzuordnung", {}) });
  const je = {}; for (const p of pos) je[p.baustelle || "—"] = (je[p.baustelle || "—"] || 0) + p.betrag; return je;
};

describe("K18 Zuordnung × mois clos", () => {
  it("réattribuer le Beleg d'un mois clos est refusé", async () => {
    expect(await jeBaustelle(), "témoin").toEqual({ "BS-Nord": 100 });
    let refus = null;
    try { await managementRepository.tankbelegZuordnen({ belegId: "b1", baustelleKey: "2026-09-08|1", baustelle: "BS-Sued", note: "", akteur: "LN" }); }
    catch (e) { refus = e.message; if (e instanceof TypeError) throw e; }
    expect(await jeBaustelle(), `ROUGE : septembre clos a bougé (refus : ${refus})`).toEqual({ "BS-Nord": 100 });
  });
});
