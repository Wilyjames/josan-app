// CSS-BUERO · 23.12.2026 — le rond « J » ne couvre jamais un bouton (ordre du Chef, capture « Ablehnen » à 1440).
import { describe, it, expect } from "vitest";
import { platzFinden, KLEIN, MINI, RAND, josanPlatzWache } from "../josanPlatz.js";
const kasten = (...l) => (x, y) => l.find(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d) || null;
const HEIM = { x: 1368, y: 828, d: 56, vw: 1440 };   // 1440 × 900 : 16 du bord droit, 16 du bas
const mitte = (p) => [HEIM.x + HEIM.d - KLEIN / 2 + p.dx, HEIM.y + HEIM.d - KLEIN / 2 + p.dy];
describe("platzFinden : où poser le rond", () => {
  it("rien à toucher dessous : il reste à sa place, à sa taille", () => expect(platzFinden({ ...HEIM, ziel: () => null })).toEqual({ klein: false, dx: 0, dy: 0, mass: 1 }));
  it("« Ablehnen » dessous : petit, dans la marge de droite, à la même hauteur, sans toucher le bouton", () => {
    const p = platzFinden({ ...HEIM, ziel: kasten([1290, 840, 1377, 872]) }), [cx, cy] = mitte(p);
    expect(p.klein).toBe(true); expect(cx + KLEIN / 2).toBe(1440 - RAND); expect(p.dy).toBe(0); expect(cx - KLEIN / 2).toBeGreaterThan(1377); expect(cy).toBeLessThan(900);
  });
  it("une marge étroite (27) : encore un peu plus petit, à la même hauteur, sans mordre la ligne", () => {
    const p = platzFinden({ ...HEIM, ziel: kasten([307, 838, 1413, 894]) }), [cx] = mitte(p); expect(p).toMatchObject({ klein: true, dy: 0, mass: MINI }); expect(cx - KLEIN * MINI / 2).toBeGreaterThan(1413); expect(cx + KLEIN * MINI / 2).toBeLessThanOrEqual(1440);
  });
  it("une ligne qui va jusqu'au bord : il monte jusqu'à la première place libre", () => {
    const p = platzFinden({ ...HEIM, ziel: kasten([300, 820, 1440, 900]) }), [, cy] = mitte(p); expect(p.klein).toBe(true); expect(cy + (KLEIN * p.mass) / 2).toBeLessThanOrEqual(820);
  });
  it("aucune place libre : il reste petit au bord, jamais perdu hors de l'écran", () => expect(platzFinden({ ...HEIM, ziel: () => ({}) })).toMatchObject({ klein: true, dy: 0 }));
});
describe("josanPlatzWache", () => {
  it("sans fenêtre, au démontage, ou dans l'app du Mitarbeiter : rien n'est branché", () => {
    const w = josanPlatzWache(); expect(w(null)).toBeUndefined(); expect(w({})).toBeUndefined(); let n = 0;
    const win = { matchMedia: () => ({ matches: true }), addEventListener: () => n++ }; w({ ownerDocument: { defaultView: win, elementsFromPoint: () => [] }, closest: () => ({}) }); expect(n).toBe(0);
  });
});
