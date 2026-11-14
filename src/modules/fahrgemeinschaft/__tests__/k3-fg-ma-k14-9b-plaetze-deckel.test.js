// 30.10.2026 · K4-COCKPIT-K14 #43 6525354049, ROT K14.9b — eine Fahrt nahm mehr
// Plätze an, als das gewählte Fahrzeug des Fuhrparks Sitze hat. Deckel :
// `sitzplaetze(fz)` beim Anlegen und beim Bearbeiten ; eine ausdrücklich höhere
// Zahl wird ABGELEHNT, mit Hinweis. Privatauto oder unbekanntes Fahrzeug : kein
// Deckel (die Maison kennt seine Sitze nicht). Fixtures erfunden (« … Muster »).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository, FAHRG_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";   // FZ-09 (T41) : ce banc joue le Schalter EIN ; le cas AUS est dans fz09-schalter-aus.test.js

const TAG = "2026-11-20";
const FLOTTE = [{ id: "fz-1", kennzeichen: "M-MU 1", typ: "auto", sitze: 4 }, { id: "fz-bus", kennzeichen: "M-MU 9", typ: "bus" }];
const DATEN = (x = {}) => ({ datum: TAG, baustelle: "Muster Süd", abfahrtZeit: "05:30", fahrerName: "Fritz Muster", fahrzeugId: "fz-1", fahrzeuge: FLOTTE, ...x });

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  _readFromFuerBank({ "fahrgemeinschaft:plaetze_deckel": "an" });
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("K14.9b · Plätze ≤ Sitze des gewählten Fahrzeugs", () => {
  it("Anlegen mit 6 Plätzen in einem Auto mit 4 Sitzen → abgelehnt, mit Hinweis, nichts gespeichert", async () => {
    await expect(fahrgemeinschaftRepository.anlegen(DATEN({ plaetze: 6 }), "EL")).rejects.toThrow(/6.*4|Sitze/);
    expect(((await sGet(FAHRG_KEY, {})).fahrten || []).length).toBe(0);
  });

  // FZ-09 (T41) : la 2e Fahrt passe au lendemain — le gel 39 refuse le même véhicule deux fois le même jour (belegungsFehler).
  it("Anlegen mit 4 (= Sitze) oder weniger, oder leer → angenommen", async () => {
    expect((await fahrgemeinschaftRepository.anlegen(DATEN({ plaetze: 4 }), "EL")).plaetze).toBe(4);
    expect((await fahrgemeinschaftRepository.anlegen(DATEN({ plaetze: "", baustelle: "Muster Nord", datum: "2026-11-21" }), "EL")).plaetze).toBe(4);
  });

  it("Bus ohne Sitzangabe: der Standard (8) ist der Deckel", async () => {
    await expect(fahrgemeinschaftRepository.anlegen(DATEN({ fahrzeugId: "fz-bus", plaetze: 9 }), "EL")).rejects.toThrow(/9.*8|Sitze/);
    expect((await fahrgemeinschaftRepository.anlegen(DATEN({ fahrzeugId: "fz-bus", plaetze: 8 }), "EL")).plaetze).toBe(8);
  });

  it("Privatauto: kein Deckel (die Sitze sind unbekannt)", async () => {
    expect((await fahrgemeinschaftRepository.anlegen(DATEN({ fahrzeugId: "privat", plaetze: 6 }), "EL")).plaetze).toBe(6);
  });

  it("Bearbeiten: Plätze über die Sitze heben → abgelehnt, die Fahrt bleibt", async () => {
    await sSet(FAHRG_KEY, { fahrten: [{ id: "F-1", datum: TAG, baustelle: "Muster Süd", fahrerName: "Fritz Muster", fahrzeugId: "fz-1", plaetze: 3, mitfahrer: [] }] });
    await expect(fahrgemeinschaftRepository.aendern("F-1", { plaetze: 7, fahrzeuge: FLOTTE }, "EL")).rejects.toThrow(/7.*4|Sitze/);
    expect((await sGet(FAHRG_KEY, {})).fahrten[0].plaetze).toBe(3);
    expect((await fahrgemeinschaftRepository.aendern("F-1", { plaetze: 4, fahrzeuge: FLOTTE }, "EL")).plaetze).toBe(4);
  });

  it("Bearbeiten: Fahrzeugwechsel mit ausdrücklich zu vielen Plätzen → abgelehnt", async () => {
    await sSet(FAHRG_KEY, { fahrten: [{ id: "F-2", datum: TAG, baustelle: "Muster Süd", fahrerName: "Fritz Muster", fahrzeugId: "fz-bus", plaetze: 8, mitfahrer: [] }] });
    await expect(fahrgemeinschaftRepository.aendern("F-2", { fahrzeugId: "fz-1", plaetze: 8, fahrzeuge: FLOTTE }, "EL")).rejects.toThrow(/8.*4|Sitze/);
  });
});
