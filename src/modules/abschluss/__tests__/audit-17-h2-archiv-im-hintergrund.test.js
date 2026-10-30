// ============================================================
//  AUDIT-BUSINESS 2026-10-30 · 17-H2 — SCHLIESSEN WARTET NICHT AUF 17
//  MONATSBÜCHER, UND VERSCHWEIGT IHRE FEHLER NICHT.
//
//  Gemessen (docs/AUDIT-BUSINESS-2026-10-30/17-lohnsaetze-monatsabschluss.md,
//  H2) : `schliessen` wartete auf `monatArchivieren` (17 Abteilungen,
//  nacheinander) — auf 390 px 10–30 s „busy“. Und `dokumentationen.fehler`
//  las niemand : der Toast sagte immer „geschlossen“.
//
//  Die Regel jetzt : mit `hintergrund: true` ist der Monat geschlossen, sobald
//  der Abschluss geschrieben ist ; die Bücher laufen danach (`archivLaeuft`),
//  und ihr Ergebnis hat EINE Meldung, die die Fehlerzahl nennt.
//  Nacheinander bleibt es : `archivieren` liest und schreibt denselben
//  Schlüssel, parallel würde ein Buch das andere überschreiben.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository, archivMeldung } from "../repository.js";
import { dokumentationRepository } from "../../dokumentation/repository.js";

const MONAT = "2026-08";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  vi.restoreAllMocks();
});

describe("17-H2 · das Archiv läuft im Hintergrund", () => {
  it("geschlossen, BEVOR die Bücher fertig sind ; das Ergebnis kommt nach", async () => {
    let loslassen;
    const halt = new Promise((r) => { loslassen = r; });
    vi.spyOn(dokumentationRepository, "monatArchivieren").mockImplementation(async () => {
      await halt;
      return { archiviert: [{ abteilung: "Lager" }], fehler: [{ abteilung: "Fuhrpark", fehler: "x" }] };
    });
    const a = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "master",
      hintergrund: true });
    expect(a.status).toBe("geschlossen");
    expect(a.dokumentationen, "noch nicht da").toBeNull();
    expect(a.archivLaeuft).toBeInstanceOf(Promise);
    loslassen();
    const d = await a.archivLaeuft;
    expect(d.fehler).toHaveLength(1);
  });

  it("ein Absturz der Archivierung wird zur Fehlerzeile, nie zur Ablehnung", async () => {
    vi.spyOn(dokumentationRepository, "monatArchivieren").mockRejectedValue(new Error("offline"));
    const a = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "master",
      hintergrund: true });
    const d = await a.archivLaeuft;
    expect(d.fehler[0].fehler).toContain("offline");
  });

  it("ohne `hintergrund` bleibt der alte Vertrag : `dokumentationen` ist da", async () => {
    vi.spyOn(dokumentationRepository, "monatArchivieren").mockResolvedValue({ archiviert: [], fehler: [] });
    const a = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Chefin", rolle: "master" });
    expect(a.dokumentationen).toEqual({ archiviert: [], fehler: [] });
  });
});

describe("17-H2 · die Meldung nennt die Fehlerzahl", () => {
  it("Fehler : Zahl, Abteilungen, Typ err", () => {
    const m = archivMeldung({ archiviert: [{}, {}], fehler: [{ abteilung: "Fuhrpark" }, { abteilung: "Lager" }] });
    expect(m.typ).toBe("err");
    expect(m.text).toContain("2");
    expect(m.text).toContain("Fuhrpark");
    expect(m.text).toContain("Lager");
  });
  it("alles archiviert : die Zahl, kein Fehler", () => {
    const m = archivMeldung({ archiviert: [{}, {}, {}], fehler: [] });
    expect(m.typ).toBe("ok");
    expect(m.text).toContain("3");
  });
  it("nichts gelesen : keine Meldung", () => {
    expect(archivMeldung(null)).toBeNull();
  });
});
