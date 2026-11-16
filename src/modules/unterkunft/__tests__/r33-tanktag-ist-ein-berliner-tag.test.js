// ============================================================
//  R33 · UNTERKUNFT — DIE TANKANFRAGE NACH MITTERNACHT LAG AM VORTAG.
//
//  Tankgeld-Abgleich (Entscheidung, Wächter). Ohne lesbare `schichtId`
//  nahm `tankTagIso` `createdAt.slice(0, 10)` — ein UTC-Zeitstempel :
//  Montag 09.11. um 00:30 in Berlin wurde Sonntag 08.11., also die Vorwoche
//  (Wochensumme, Tageszahl, Budget-Prüfung in der falschen Woche).
// ============================================================
import { describe, it, expect } from "vitest";
import { tankTagIso } from "../tankgeld.js";

describe("R33 — der Tag einer Tankanfrage ist ein Berliner Tag", () => {
  it("00:30 Berlin am Montag ist Montag", () => {
    expect(tankTagIso({ createdAt: "2026-11-08T23:30:00.000Z" }, [])).toBe("2026-11-09");
  });
  it("Sommerzeit : 00:30 Berlin am 01.07. ist der 01.07.", () => {
    expect(tankTagIso({ createdAt: "2026-06-30T22:30:00.000Z" }, [])).toBe("2026-07-01");
  });
  it("tagsüber unverändert, reines Datum unverändert", () => {
    expect(tankTagIso({ createdAt: "2026-11-09T10:00:00.000Z" }, [])).toBe("2026-11-09");
    expect(tankTagIso({ createdAt: "2026-11-09" }, [])).toBe("2026-11-09");
  });
});
