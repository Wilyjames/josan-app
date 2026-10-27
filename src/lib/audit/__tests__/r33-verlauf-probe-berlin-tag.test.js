// ============================================================
//  R3.3 QM/Audit — die Verlauf-Zeile der Audit-Probe schnitt den Tag in UTC.
//
//  `verlaufFuerProbe` nahm den Tag einer Verlauf-Eintragung als
//  `ts.slice(0, 10)`, also den UTC-Tag. Ein Geste am 01.11. um 00:30 in
//  Berlin trägt `2026-10-31T23:30:00Z`: er zählte in die Oktober-Prüfung und
//  fehlte im November. Umgekehrt fehlte ein Geste vom 01.10. 00:30 Berlin
//  (`2026-09-30T22:30:00Z`) in der Oktober-Prüfung. Der Tag der Firma ist
//  der Berliner Tag (`berlinTag`, wie S039-7 in nichtkonformitaeten.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { verlaufFuerProbe } from "../quellen.js";

const OKTOBER = { von: "2026-10-01", bis: "2026-10-31" };
const NOVEMBER = { von: "2026-11-01", bis: "2026-11-30" };

describe("R3.3 · Audit-Probe Verlauf — Periode nach Berliner Tag", () => {
  it("01.10. 00:30 Berlin gehört zum Oktober", () => {
    const e = [{ id: "v1", ref: "AKTE-2026-0042", ts: "2026-09-30T22:30:00.000Z", aktion: "x" }];
    expect(verlaufFuerProbe({ eintraege: e, refs: ["AKTE-2026-0042"], zeitraum: OKTOBER })
      .map((x) => x.id)).toEqual(["v1"]);
  });

  it("01.11. 00:30 Berlin gehört zum November, nicht zum Oktober", () => {
    const e = [{ id: "v2", ref: "AKTE-2026-0042", ts: "2026-10-31T23:30:00.000Z", aktion: "x" }];
    expect(verlaufFuerProbe({ eintraege: e, refs: ["AKTE-2026-0042"], zeitraum: OKTOBER })).toEqual([]);
    expect(verlaufFuerProbe({ eintraege: e, refs: ["AKTE-2026-0042"], zeitraum: NOVEMBER })
      .map((x) => x.id)).toEqual(["v2"]);
  });

  it("ein reines Datum bleibt dieser Tag", () => {
    const e = [{ id: "v3", ref: "AKTE-2026-0042", am: "2026-10-31", aktion: "x" }];
    expect(verlaufFuerProbe({ eintraege: e, refs: ["AKTE-2026-0042"], zeitraum: OKTOBER })
      .map((x) => x.id)).toEqual(["v3"]);
  });
});
