// 11.11.2026 · M1.c-kraft · P033-F5 (parcours 033, mineur) — Σ Bericht,
// « KRAFTSTOFF — ABWEICHUNGEN » : « Der ins Kosten fließende Betrag » n'est
// pas de l'allemand (« die Kosten » est un pluriel) → « in die Kosten ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = readFileSync(fileURLToPath(new URL("../components/KraftstoffAbweichungen.jsx", import.meta.url)), "utf8");

describe("P033-F5 · la phrase d'aide des Abweichungen", () => {
  it("dit « in die Kosten », plus « ins Kosten »", () => {
    expect(SRC).not.toContain("ins Kosten");
    expect(SRC).toContain("Der in die Kosten fließende Betrag ist immer der GESENDETE (freigegebene), nie der Vorschlag.");
  });
});
