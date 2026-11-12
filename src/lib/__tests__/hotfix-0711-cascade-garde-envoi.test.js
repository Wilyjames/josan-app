// ============================================================
//  07.11.2026 · ORDRE DE LE PROPRIÉTAIRE (hotfix prod) — « la modification sans
//  Plan senden ne doit pas enlever ce qui était déjà là au préalable ».
//  Constat prod : le 06.11 au soir, une modification de Baustelle (cascade)
//  a effacé les 24 envois de la KW45 (state:wa) → la semaine en cours a
//  disparu chez tous les Mitarbeiter. La cascade ne touche plus à state:wa.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../baustelleCascade.js", import.meta.url), "utf8");

describe("hotfix 07.11 — la cascade Baustelle garde l'envoi", () => {
  it("state:wa n'est plus dans la boucle qui purge la semaine touchée", () => {
    expect(SRC).not.toMatch(/for \(const key of \[[^\]]*"state:wa"[^\]]*\]\)/);
    expect(SRC).toMatch(/for \(const key of \["state:erinner"\]\)/);
  });
});
