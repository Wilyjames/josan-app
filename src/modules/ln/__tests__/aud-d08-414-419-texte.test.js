// ============================================================
//  04.11.2026 · AUD-D08-414 — « Oliver GrantSakra der Schicht » (libellé
//  collé) ; AUD-D08-419 — messages épinglés deux fois et rôle doublé
//  « LN-Management · LN-Management ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("AUD-D08-414 / 419 · libellés", () => {
  it("les Empfänger et leur provenance sont séparés par « · »", () => {
    const s = readFileSync("src/modules/ln/components/LnwVorbereitung.jsx", "utf8");
    expect(s).toMatch(/\{empfaenger\.ziele\.join\(", "\)\}\{" · "\}/);
  });
  it("le fil ne répète pas les messages épinglés, et le rôle ne se répète pas après le nom", () => {
    const s = readFileSync("src/modules/ln/components/SakraKanal.jsx", "utf8");
    expect(s).toContain("kanal.nachrichten.filter((m) => !m.gepinnt).map((m) => {");
    expect(s).toContain("String(rolleText).trim() !== String(m.vonName || \"\").trim()");
  });
});
