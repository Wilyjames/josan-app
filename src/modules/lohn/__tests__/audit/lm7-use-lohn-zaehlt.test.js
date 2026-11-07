// AUDIT L-M7 (06.11.2026) — la porte de la paie pour les écrans de COÛT, côté module Lohn. Le branchement dans la
// Statistik et le GF-Cockpit est le R2 de B.stat (coord/stat-kosten, `useLohnPforte`) ; ici vit la règle : la
// Bestätigung de la paie (`zaehltMit`), SANS `bisTag` — une Schicht planifiée reste un coût.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/modules/lohn/lohnMonatQuelle.js", "utf8");
describe("L-M7 · useLohnZaehlt", () => {
  it("existe, juge par zaehltMit, efface bisTag, et ne juge rien tant que la configuration est en lecture", () => {
    const i = SRC.indexOf("export function useLohnZaehlt(data)");
    expect(i).toBeGreaterThan(0);
    const corps = SRC.slice(i, SRC.indexOf("\n}\n", i));
    expect(corps).toMatch(/bisTag: null/);
    expect(corps).toMatch(/zaehltMit\(e, ohneBis, statusMap\)/);
    expect(corps).toMatch(/kf\.laedt \? null/);
  });
});
