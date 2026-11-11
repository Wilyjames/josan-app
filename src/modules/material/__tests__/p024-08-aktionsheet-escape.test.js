// ============================================================
//  11.11.2026 · P024-08 (bus …r15a…ltd6) — la fiche article
//  (MaterialAktionSheet) ne se fermait pas à Échap : aucun écouteur clavier.
//  Attendu (convention des feuilles de la maison) : Échap ferme, sauf pendant
//  un envoi, et pas quand une boîte ouverte au-dessus a déjà pris la touche.
//  Le dépôt n'a pas jsdom : preuve sur la SOURCE (comme n°288).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../components/MaterialAktionSheet.jsx", import.meta.url), "utf8");

describe("P024-08 · Échap ferme la fiche article", () => {
  it("un écouteur keydown « Escape » appelle onClose, posé et retiré par un effet", () => {
    expect(src).toMatch(/import \{ useEffect, /);
    expect(src).toMatch(/e\.key === "Escape"/);
    expect(src).toMatch(/window\.addEventListener\("keydown", k\); return \(\) => window\.removeEventListener\("keydown", k\)/);
  });
  it("pas pendant un envoi, pas si la touche est déjà prise", () => {
    expect(src).toMatch(/!e\.defaultPrevented && !busy && onClose/);
  });
});
