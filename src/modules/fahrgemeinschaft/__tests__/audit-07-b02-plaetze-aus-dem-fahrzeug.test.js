// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 07-B-02 — EINE FAHRT OHNE PLÄTZE HAT DIE
//  PLÄTZE IHRES FAHRZEUGS, NICHT NULL.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/07-fahrgemeinschaft.md, B-02) :
//  `plaetze: +daten.plaetze || 0` — blieb „Plätze“ leer, hatte die Fahrt 0
//  Plätze, und jedes „Einsteigen“ endete mit „Auto ist voll“. „Fahrt
//  bearbeiten“ hatte kein Feld „Plätze“.
//
//  Die Regel jetzt (EINE, `plaetzeVorgabe`) : eine Zahl > 0 gilt ; sonst die
//  Plätze des Fahrzeugs (`sitzplaetze`, wie `fahrtAusVorschlag`) ; ein
//  Privatauto oder ein unbekanntes Fahrzeug nimmt die Auto-Vorgabe. Nur eine
//  Fahrt ganz ohne Fahrzeug bleibt bei 0. Ändern prüft die Überbelegung.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../repository.js";
import { plaetzeVorgabe, SITZE_STANDARD } from "../logic.js";

const TAG = "2026-09-07";
const FZ = [
  { id: "fz-bus", typ: "bus", kennzeichen: "DA-B 8", sitze: 8, status: "aktiv" },
  { id: "fz-auto", typ: "auto", kennzeichen: "DA-A 4", status: "aktiv" },
];

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

const anlegen = (extra) => fahrgemeinschaftRepository.anlegen({ datum: TAG, baustelle: "Worms Hbf",
  fahrerId: "ma-a", fahrerName: "Anton", fahrzeuge: FZ, ...extra }, "EL");

describe("07-B-02 · Plätze aus dem Fahrzeug", () => {
  it("Bus, Plätze leer → 8, und einsteigen geht", async () => {
    const f = await anlegen({ fahrzeugId: "fz-bus", plaetze: "" });
    expect(f.plaetze).toBe(8);
    await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-b", name: "Pb" }, "EL");
  });
  it("Auto ohne `sitze` → Auto-Vorgabe", async () => {
    expect((await anlegen({ fahrzeugId: "fz-auto" })).plaetze).toBe(SITZE_STANDARD.auto);
  });
  it("Privatauto, Plätze 0 → Auto-Vorgabe", async () => {
    expect((await anlegen({ fahrzeugId: "privat", plaetze: 0 })).plaetze).toBe(SITZE_STANDARD.auto);
  });
  it("eine angegebene Zahl gilt", async () => {
    expect((await anlegen({ fahrzeugId: "fz-bus", plaetze: 3 })).plaetze).toBe(3);
  });
  it("ohne Fahrzeug bleibt es bei 0", () => {
    expect(plaetzeVorgabe("", null, FZ)).toBe(0);
  });
});

describe("07-B-02 · Plätze ändern", () => {
  it("Plätze lassen sich ändern", async () => {
    const f = await anlegen({ fahrzeugId: "fz-bus" });
    const neu = await fahrgemeinschaftRepository.aendern(f.id, { plaetze: 5, fahrzeuge: FZ }, "EL");
    expect(neu.plaetze).toBe(5);
  });
  it("weniger Plätze als Mitfahrer : Ablehnung, nichts ändert sich", async () => {
    const f = await anlegen({ fahrzeugId: "fz-bus" });
    for (const n of ["b", "c", "d"])
      await fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-" + n, name: "P" + n }, "EL");
    await expect(fahrgemeinschaftRepository.aendern(f.id, { plaetze: 2, fahrzeuge: FZ }, "EL"))
      .rejects.toThrow(/Plätze/);
    const [jetzt] = await fahrgemeinschaftRepository.liste();
    expect(jetzt.plaetze).toBe(8);
  });
  it("Plätze leeren beim Ändern → wieder die Plätze des Fahrzeugs", async () => {
    const f = await anlegen({ fahrzeugId: "fz-bus", plaetze: 3 });
    const neu = await fahrgemeinschaftRepository.aendern(f.id, { plaetze: "", fahrzeuge: FZ }, "EL");
    expect(neu.plaetze).toBe(8);
  });
});
