// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R3) — la feuille de Heute (Sheet) : focus et Échap (sheetFokus.js).
//  Avant : aria-modal sans focus, et l'écoute d'Échap refaite à chaque rendu. Document factice, aucun réseau.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { sheetOeffnen } from "../../modules/ma-design/sheetFokus.js";

const welt = () => {
  const hoerer = new Set();
  const doc = { activeElement: null, addEventListener: (t, f) => t === "keydown" && hoerer.add(f), removeEventListener: (t, f) => hoerer.delete(f),
    contains: (el) => !!(el && el.drin), druecke: (key) => [...hoerer].forEach((f) => f({ key })), hoerer };
  const el = (name) => ({ name, drin: true, focus: vi.fn(function () { doc.activeElement = this; }) });
  return { doc, el };
};

describe("revue 11.11 · Heute, la feuille : focus et Échap", () => {
  it("à l'ouverture, le focus va sur « Schließen » ; à la fermeture, il revient au bouton d'avant", () => {
    const { doc, el } = welt(); const vorher = el("zeile"), x = el("x");
    doc.activeElement = vorher;
    const zu = sheetOeffnen({ doc, zuRef: { current: () => {} }, knopf: x });
    expect(doc.activeElement).toBe(x);
    zu();
    expect(doc.activeElement).toBe(vorher);
  });
  it("Échap appelle le onZu DU MOMENT (une seule écoute, jamais l'ancienne fonction) ; fermée, Échap ne fait plus rien", () => {
    const { doc, el } = welt(); const a = vi.fn(), b = vi.fn(); const zuRef = { current: a };
    const zu = sheetOeffnen({ doc, zuRef, knopf: el("x") });
    expect(doc.hoerer.size).toBe(1);
    zuRef.current = b;                 // nouveau rendu de l'appelant : nouvelle fonction
    doc.druecke("Enter"); doc.druecke("Escape");
    expect(a).not.toHaveBeenCalled(); expect(b).toHaveBeenCalledTimes(1);
    zu(); doc.druecke("Escape");
    expect(doc.hoerer.size).toBe(0); expect(b).toHaveBeenCalledTimes(1);
  });
  it("l'élément d'avant a quitté la page : on ne lui rend pas le focus, sans lever ; sans document : rien", () => {
    const { doc, el } = welt(); const vorher = el("weg"); vorher.drin = false; doc.activeElement = vorher;
    const zu = sheetOeffnen({ doc, zuRef: { current: null }, knopf: el("x") });
    expect(() => zu()).not.toThrow();
    expect(vorher.focus).not.toHaveBeenCalled();
    expect(() => sheetOeffnen({})()).not.toThrow();
  });
  it("Sheet branche sheetOeffnen une seule fois (deps []) et pose la ref sur « Schließen »", () => {
    const S = readFileSync(new URL("../../modules/ma-design/MaHeute.jsx", import.meta.url), "utf8");
    const sheet = S.slice(S.indexOf("export function Sheet("), S.indexOf("export function AllesZurSchichtKarte"));
    expect(sheet).toMatch(/return sheetOeffnen\(\{ doc: [^\n]*zuRef, knopf: xRef\.current \}\);\n {2}\}, \[\]\);/);
    expect(sheet).toContain('data-anker="heute.panel.schliessen" ref={xRef}');
    expect(sheet).not.toContain("}, [onZu]);\n  return");
  });
});
