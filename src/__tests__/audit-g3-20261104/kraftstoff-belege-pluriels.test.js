// ============================================================
//  Business-Audit 04.11.2026, lot g3 — onglet « Belege & Geld » relu dans le
//  code (non couvert à l'écran) : trois pluriels « (e)/(en) » et des toasts
//  d'erreur qui pouvaient être vides (`toast(e.message)` sans repli).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const S = readFileSync(join(__dirname, "../../modules/kraftstoff/components/LeitstandBelege.jsx"), "utf8");

describe("Kraftstoff · Belege & Geld parle allemand, et ne se tait pas", () => {
  it("aucun « (e) » / « (en) » dans les textes", () => {
    expect(S).not.toMatch(/tt\("[^"]*\((e|en)\)[^"]*"\)/);
  });
  it("aucun toast d'erreur sans repli", () => {
    expect(S).not.toContain('toast(e.message, "err")');
  });
});
