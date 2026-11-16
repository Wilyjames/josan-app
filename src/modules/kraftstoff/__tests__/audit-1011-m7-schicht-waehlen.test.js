// Audit métier 10.11.2026 · tank-fuhrpark m7 — « Heute geplant … » CHOISIT la Schicht de la demande :
// le mot « bestätigen » laissait croire au MA qu'il confirmait son plan.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const quelle = readFileSync(fileURLToPath(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");

describe("audit 10.11 tank m7 — « Diese Schicht wählen »", () => {
  it("le bouton « Heute geplant » dit « wählen », plus « bestätigen »", () => {
    expect(quelle).toMatch(/data-anker="kraftstoff\.schicht-heute-uebernehmen"[\s\S]{0,120}tt\("Diese Schicht wählen"\)/);
    expect(quelle).not.toMatch(/Diese Schicht bestätigen/);
  });
});
