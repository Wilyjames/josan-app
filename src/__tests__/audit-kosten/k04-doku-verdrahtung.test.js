// AUDIT-KOSTEN K04 — la Dokumentation Rentabilität doit recevoir les MÊMES entrées
// carburant que l'écran (statistik/firmenkosten.js) : `fuelBy: geld.fuelBy` (estimation)
// et `echterKraftstoff` (les chantiers au carburant payé, où l'estimation se tait).
// Règle « payé, sinon estimation » (26.10). Banc de câblage : on intercepte les deux bouts.
import { describe, it, expect, beforeEach, vi } from "vitest";

const FUEL = { e1: 40 };
const gesehen = [];
vi.mock("../../lib/geld.js", async (orig) => {
  const m = await orig();
  return { ...m, buildGeld: (...a) => { const g = m.buildGeld(...a); return { ...g, fuelBy: FUEL }; } };
});
vi.mock("../../modules/statistik/logic.js", async (orig) => {
  const m = await orig();
  return { ...m, rentabilitaetJeBaustelle: (args) => { gesehen.push(args); return m.rentabilitaetJeBaustelle(args); } };
});
vi.mock("../../modules/statistik/sammler.js", async (orig) => {
  const m = await orig();
  return { ...m, abgeleiteteKosten: () => [{ id: "kp1", quelle: "kraftstoff_anfrage", baustelle: "BS-PAYE", betrag: 25, datum: "2026-10-01" }] };
});

import { MEM, setDemo } from "../../lib/storage.js";
import { dokumentationRepository } from "../../modules/dokumentation/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); gesehen.length = 0; });

describe("K04 Dokumentation × écran : mêmes entrées carburant", () => {
  it("le Wirtschaftsbuch passe l'estimation ET la liste des chantiers au carburant payé", async () => {
    await dokumentationRepository.zusammenstellen({ abteilungId: "statistik", art: "jahr", datum: "2026", drole: "statistiker", akteur: "Stat", jetzt: new Date() });
    const a = gesehen.find((x) => x && x.einsaetze);
    expect(a, "rentabilitaetJeBaustelle appelée par le livre").toBeTruthy();
    expect(a.fuelBy, "ROUGE si fuelBy: {} — l'estimation disparaît du document").toBe(FUEL);
    expect(a.echterKraftstoff instanceof Set, "echterKraftstoff transmis").toBe(true);
    expect([...a.echterKraftstoff]).toEqual(["BS-PAYE"]);
  }, 120000);
});
