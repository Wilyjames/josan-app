// ============================================================
//  R3.5.5 · 28.10.2026 — Nachtrag EXT-25 (Koordinator #34): benannte Ausnahme
//  `planfolger_geburt`. LN und Checkliste entstehen beim Laden des Plans ohne
//  Geste (Inhaber-Wortlaut 507/452/516, lib/dokument/planFolger.js). Die
//  Wächter-Bank deckt NUR die Geburt eines fehlenden Plan-Dokuments:
//   ① dokument_setzen einer Fiche in Version 1 ohne Vorgänger, je Dokument
//     einmal (rot ohne Fix: die Ausnahme fehlte) ;
//   ② ihre eine Verlauf-Zeile (eventlog + eventlog_stand) je Geburt ;
//   ③ nicht gedeckt: ohne Geburt (neue Version, Ganz-Schreiben von
//     state:dokumente), zweites Öffnen derselben Fiche, eventlog ohne Geburt.
//  Boot-Bank: `--waechter --rollen einsatzleiter --ansichten Wochenplan
//  --plan-geburt --durchlassen` (zweites Öffnen und Neustart: 0).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { benannteAusnahme, BENANNTE_AUSNAHMEN } from "../lib/leseAufrufe.js";

const DOK = "rpc/dokument_setzen[state:dokumente]";

describe("R3.5.5 · planfolger_geburt", () => {
  it("① + ② je Dokument eine Geburt, je Geburt eine Verlauf-Zeile", () => {
    expect(BENANNTE_AUSNAHMEN.map((a) => a.name)).toContain("planfolger_geburt");
    const z = new Map();
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-lnw-1" })).toBe("planfolger_geburt");
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe("planfolger_geburt");
    expect(benannteAusnahme("state:eventlog_stand", { zaehler: z })).toBe("planfolger_geburt");
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-check-1" })).toBe("planfolger_geburt");   // zweite Fiche derselben Grappe
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe("planfolger_geburt");
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe(null);   // mehr Zeilen als Geburten
  });
  it("③ nicht gedeckt: ohne Geburt, zweites Mal, Ganz-Schreiben, eventlog allein", () => {
    const z = new Map();
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe(null);
    expect(benannteAusnahme(DOK, { zaehler: z })).toBe(null);   // neue Version / kein Dokument
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-lnw-1" })).toBe("planfolger_geburt");
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-lnw-1" })).toBe(null);
    expect(benannteAusnahme("state:dokumente", { zaehler: z })).toBe(null);
  });
});
