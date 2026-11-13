// PR-dispo-c-01 / -02 (MAJEURS) — repris du banc rouge de m2/p-dispo-c-1111 @25d819ec69, assertions inchangées ; VERT après belegungsFehler (logic.js).
// ============================================================
//  PROFILS 1111 · Dispo · axe C (collisions) · groupe « objekt » · OBJEKT-1 / OBJEKT-2
//  Deux Disponenten donnent le même véhicule à deux conducteurs (sonde
//  scripts/profils-1111/dispo-c-objekt-fahrgemeinschaft.mjs, F2/F3) : le
//  magasin rejoue bien le perdant (compare-and-swap), mais la porte
//  `anlegen` ne relit AUCUNE règle d'occupation sur la liste fraîche — elle
//  ne connaît que « monter » (`einsteigenPruefen`, audit FG n°10).
//  Attendu : la seconde attribution est refusée (ou exige un motif), comme
//  le passager déjà assis ailleurs (« Fährt am … schon mit »).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../../modules/fahrgemeinschaft/repository.js";

const TAG = "2026-11-11";
const FLOTTE = [{ id: "fz-1", kennzeichen: "BK-DC 1", typ: "auto", status: "verfuegbar", tuevBis: "2027-12-31" },
  { id: "fz-2", kennzeichen: "BK-DC 2", typ: "auto", status: "verfuegbar", tuevBis: "2027-12-31" }];
const SCHEINE = Object.fromEntries(["ma-a", "ma-b"].map((id) => [id, { nummer: "B-" + id, klasse: "B", gueltigBis: "2029-01-01" }]));
const fahrt = (o) => ({ datum: TAG, abfahrtZeit: "06:30", fahrzeuge: FLOTTE, fuehrerscheine: SCHEINE, ...o });

beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("Dispo C · objekt — une voiture, un conducteur : une seule Fahrt à la fois", () => {
  it("OBJEKT-1 : le MÊME véhicule, même jour, même heure, second conducteur → refusé", async () => {
    await fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank A", fahrerId: "ma-a", fahrerName: "A", fahrzeugId: "fz-1" }), "Dispo A");
    await expect(fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank B", fahrerId: "ma-b", fahrerName: "B", fahrzeugId: "fz-1" }), "Dispo B"))
      .rejects.toThrow();
    expect((await fahrgemeinschaftRepository.liste()).filter((f) => f.fahrzeugId === "fz-1")).toHaveLength(1);
  });

  it("OBJEKT-2 : le MÊME conducteur, même jour, même heure, seconde voiture → refusé", async () => {
    await fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank A", fahrerId: "ma-a", fahrerName: "A", fahrzeugId: "fz-1" }), "Dispo A");
    await expect(fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank C", fahrerId: "ma-a", fahrerName: "A", fahrzeugId: "fz-2" }), "Dispo A"))
      .rejects.toThrow();
    expect((await fahrgemeinschaftRepository.liste()).filter((f) => f.fahrerId === "ma-a")).toHaveLength(1);
  });

  it("OBJEKT-1 bis : « Fahrt bearbeiten » ne peut pas y remettre le véhicule déjà parti", async () => {
    await fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank A", fahrerId: "ma-a", fahrerName: "A", fahrzeugId: "fz-1" }), "Dispo A");
    const zwei = await fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank B", fahrerId: "ma-b", fahrerName: "B", fahrzeugId: "fz-2" }), "Dispo B");
    await expect(fahrgemeinschaftRepository.aendern(zwei.id, { fahrzeugId: "fz-1", fahrzeuge: FLOTTE }, "Dispo B")).rejects.toThrow();
  });
});

describe("PR-dispo-c-01/02 — ce qui reste permis, et ce que dit le refus", () => {
  it("même véhicule le même jour à une autre heure : permis ; le refus nomme le véhicule et la Fahrt", async () => {
    await fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank A", fahrerId: "ma-a", fahrerName: "A", fahrzeugId: "fz-1" }), "Dispo A");
    await fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank B", fahrerId: "ma-b", fahrerName: "B", fahrzeugId: "fz-1", abfahrtZeit: "14:00" }), "Dispo B");
    await expect(fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank C", fahrerId: "ma-b", fahrerName: "B", fahrzeugId: "fz-1", abfahrtZeit: "" , datum: TAG }), "Dispo C"))
      .rejects.toThrow("Fahrzeug BK-DC 1 fährt am 11.11.2026 schon: Bank A (A) — anderes Fahrzeug wählen.");
  });
  it("Fahrt bearbeiten sans toucher au véhicule ni au conducteur : pas de refus", async () => {
    const eins = await fahrgemeinschaftRepository.anlegen(fahrt({ baustelle: "Bank A", fahrerId: "ma-a", fahrerName: "A", fahrzeugId: "fz-1" }), "Dispo A");
    await expect(fahrgemeinschaftRepository.aendern(eins.id, { fahrzeugId: "fz-1", fahrerId: "ma-a", abfahrtOrt: "Hof", fahrzeuge: FLOTTE, fuehrerscheine: SCHEINE }, "Dispo A")).resolves.toBeTruthy();
  });
});
