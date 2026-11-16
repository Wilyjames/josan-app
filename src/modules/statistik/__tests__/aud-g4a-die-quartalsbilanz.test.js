// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — AUD-D17-004.
//  « Es gibt keine Quartalsbilanz » (business audit 30.10, GESAMT-K4 G16) :
//  Rentabilität ne proposait que Tag · Woche · Monat · Jahr. Toujours absent
//  sur staging le 04.11 (bundle CkGyJDSK).
//  Attendu : une période « Quartal » (clé AAAA-Qn, bornes locales du premier
//  au dernier jour du trimestre), lue par les mêmes portes que les autres.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PERIODEN, periodeLabel, periodenKey, periodenTitel, periodenFenster, inPeriode,
  kostenHorizont, gemerktePeriode } from "../logic.js";

describe("AUD-D17-004 · le Quartal, une période comme les autres", () => {
  it("la barre de période le propose, entre Monat et Jahr, et il survit au F5", () => {
    expect(PERIODEN).toContain("quartal");
    expect(periodeLabel("quartal")).toBe("Quartal");
    expect(gemerktePeriode("quartal")).toBe("quartal");
  });

  it("clé, titre et bornes : 04.11.2026 → 2026-Q4 « 4. Quartal 2026 », 01.10 → 31.12", () => {
    expect(periodenKey("2026-11-04", "quartal")).toBe("2026-Q4");
    expect(periodenTitel("2026-Q4", "quartal")).toBe("4. Quartal 2026");
    expect(periodenFenster("quartal", "2026-11-04")).toEqual({ von: "2026-10-01", bis: "2026-12-31" });
    expect(periodenFenster("quartal", "2026-02-10")).toEqual({ von: "2026-01-01", bis: "2026-03-31" });
    expect(kostenHorizont("quartal", "2026-08-15")).toBe("2026-09-30");
  });

  it("appartenance : le 30.09 est au Q3, le 01.10 au Q4", () => {
    expect(inPeriode("2026-09-30", "quartal", "2026-08-01")).toBe(true);
    expect(inPeriode("2026-10-01", "quartal", "2026-08-01")).toBe(false);
  });

  it("la flèche ‹ › avance d'un trimestre (trois mois, garde du 31)", () => {
    const src = readFileSync(fileURLToPath(new URL("../components/StatistikBereich.jsx", import.meta.url)), "utf8");
    expect(src).toMatch(/periode === "quartal"\) \{ d\.setDate\(1\); d\.setMonth\(d\.getMonth\(\) \+ 3 \* richtung\);/);
  });
});
