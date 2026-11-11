// AV-18 (M2.audit-verwaltung, m2/audit-verwaltung-1111 @e2ca7ac630) — copie sans skip du banc .rouge :
// le journal « Verwaltung » montre aussi le domaine stammdaten (le geste s'y écrit ; le serveur permet la lecture).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("AV-18 — journal Verwaltung avec le domaine stammdaten", () => {
  it("EIGENE_VERLAUF_DOMAENEN.verwaltung contient « stammdaten »", () => {
    const src = readFileSync("src/legacy/App.jsx", "utf8");
    expect(src).toMatch(/logEreignis\(\{domaene:"stammdaten",aktion:"mitarbeiter_entfernt"/);
    const m = src.match(/export const EIGENE_VERLAUF_DOMAENEN=\{\s*verwaltung:(\[[^\]]*\])/);
    expect(m).toBeTruthy();
    expect(JSON.parse(m[1])).toContain("stammdaten");
  });
});
