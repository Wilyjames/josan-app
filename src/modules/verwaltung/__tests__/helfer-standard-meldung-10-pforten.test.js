// 30.10.2026 · Meldung des Inhabers Nr. 10 — die PFORTEN, gegen den Kern gemessen
// (K4-PRÜFER-HELFER 6523785087, Delta 1). Ein MA ohne Funktion wird an der
// Planungs-Pforte und an der Lohn-Dokumentsperre als 200 HELFER geprüft ; die
// Dispo legt eine neue Fiche mit Helfer an. Fixtures erfunden (« … Muster »).
import { describe, it, expect, vi } from "vitest";

// Typ « Prüfungsschein 200 HELFER » wie der Standard-Seed (Voraussetzung 200/225),
// ein Exemplar ABGELAUFEN : es sperrt unter beiden `dokumentRegel`.
const TYP = { id: "T200", name: "Prüfungsschein 200 HELFER", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["200", "225"] };
const DOK = (maId) => ({ id: "D-" + maId, mitarbeiterId: maId, typId: "T200", ablaufAm: "2026-01-31", createdAt: "2025-01-01T00:00:00Z" });
const OHNE = { id: "MA-1", name: "Alma Muster" };
const SIPO = { id: "MA-2", name: "Almar Muster", funktionen: ["100 SI"] };

vi.mock("../repository.js", () => ({
  verwaltungRepository: { uebersicht: async () => ({ maDokumente: [DOK("MA-1"), DOK("MA-2")], dokumentTypen: [TYP], maFunktionen: {} }) },
}));

const { darfEingeplantWerden } = await import("../../einsatzsteuerung/logic.js");
const { lohnRepository } = await import("../../lohn/repository.js");
const { alleNamenAufloesen } = await import("../../../lib/dispo/wocheErsetzenPlan.js");

const kontext = () => ({ stammdaten: { mitarbeiter: [OHNE, SIPO] }, maDokumente: [DOK("MA-1"), DOK("MA-2")], dokumentTypen: [TYP], maFunktionen: {} });

describe("Meldung 10 — die Pforten lesen einen MA ohne Funktion als Helfer", () => {
  it("Planung: Schicht ohne Funktion, MA ohne Funktion, 200-Schein abgelaufen → gesperrt, mit Grund", () => {
    const r = darfEingeplantWerden(OHNE, { datum: "2026-11-10", funktion: "", name: OHNE.name }, kontext());
    expect(r.erlaubt).toBe(false);
    expect(JSON.stringify(r.gruende)).toMatch(/Prüfungsschein 200 HELFER/);
  });

  it("Planung: derselbe Schein sperrt einen MA mit eigener Funktion (100 SI) NICHT", () => {
    const r = darfEingeplantWerden(SIPO, { datum: "2026-11-10", funktion: "", name: SIPO.name }, kontext());
    expect(JSON.stringify(r.gruende)).not.toMatch(/Prüfungsschein 200 HELFER/);
  });

  it("Lohn-Dokumentsperre (Rückfallpfad ohne lohnRes): MA ohne Funktion → Sperrtext mit dem 200-Schein", async () => {
    const t = await lohnRepository.dokumentSperre({ mitarbeiterId: "MA-1", stammdaten: { mitarbeiter: [OHNE, SIPO] }, jetzt: new Date("2026-11-10T12:00:00Z") });
    expect(t).toMatch(/Prüfungsschein 200 HELFER/);
    const s = await lohnRepository.dokumentSperre({ mitarbeiterId: "MA-2", stammdaten: { mitarbeiter: [OHNE, SIPO] }, jetzt: new Date("2026-11-10T12:00:00Z") });
    expect(s || "").not.toMatch(/Prüfungsschein 200 HELFER/);
  });

  it("Dispo: alleNamenAufloesen legt die neue Fiche mit 200 HELFER an", () => {
    const w = { blocks: [{ pers: [{ perDay: [{ gemeldet: "Max Muster" }] }] }] };
    let n = 0;
    const r = alleNamenAufloesen(w, [], () => `MA-NEU-${++n}`);
    expect(r.neueFiches).toHaveLength(1);
    expect(r.neueFiches[0].funktionen).toEqual(["200 HELFER"]);
  });
});
