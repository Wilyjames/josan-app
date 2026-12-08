// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B13 — VERLAUF : DIE PERIODENFELDER ÖFFNEN AUF
//  DEM TAG DES GERÄTS.
//  Beim Öffnen setzt der Verlauf Tag / KW / Monat / Jahr auf « heute » —
//  aus `new Date()` mit den LOKALEN Feldern. Auf einem Gerät in UTC ist es
//  um 00:30 Berliner Zeit noch der Vortag ; am 01.01. um 00:30 sogar noch
//  das Vorjahr (Monat 12, Jahr, KW). Jetzt : der Berliner Tag.
//  ROT auf c7856fce90 (die Hilfe fehlt ; die Ansicht rechnet lokal).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as Z from "../../modules/verlauf/zeitraum.js";

describe("B13 · heute = Berliner Tag", () => {
  it("01.01.2027 00:30 Berlin (31.12. 23:30Z) → 2027", () => {
    const f = Z.verlaufHeuteFelder(Date.parse("2026-12-31T23:30:00Z"));
    expect(f).toEqual({ tag: "2027-01-01", woche: "2026-W53", monat: "2027-01", jahr: "2027" });
  });
  it("gewöhnlicher Mittag", () => {
    expect(Z.verlaufHeuteFelder(Date.parse("2026-12-08T11:00:00Z"))).toEqual({ tag: "2026-12-08", woche: "2026-W50", monat: "2026-12", jahr: "2026" });
  });
  it("VerlaufView nutzt die Hilfe", () => {
    const s = readFileSync("src/modules/verlauf/components/VerlaufView.jsx", "utf8");
    expect(s).toContain("verlaufHeuteFelder(nun)");
  });
});
