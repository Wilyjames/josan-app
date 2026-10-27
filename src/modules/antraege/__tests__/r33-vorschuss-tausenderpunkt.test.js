// R3.3 — Vorschuss: „1.500“ (deutscher Tausenderpunkt) ging als 1,50 € hinaus.
import { describe, it, expect } from "vitest";
import { betragZahl } from "../logic.js";

describe("R3.3 betragZahl liest den Tausenderpunkt", () => {
  it("1.500 → 1500, 12.000 → 12000, 1.000.000 → 1000000", () => {
    expect(betragZahl("1.500")).toBe(1500);
    expect(betragZahl("12.000")).toBe(12000);
    expect(betragZahl("1.000.000")).toBe(1000000);
  });
  it("Dezimalschreibweisen bleiben (249.50, 1.5, 1.234,50, 150,50)", () => {
    expect(betragZahl("249.50")).toBe(249.5);
    expect(betragZahl("1.5")).toBe(1.5);
    expect(betragZahl("1.234,50")).toBe(1234.5);
    expect(betragZahl("150,50")).toBe(150.5);
  });
});
