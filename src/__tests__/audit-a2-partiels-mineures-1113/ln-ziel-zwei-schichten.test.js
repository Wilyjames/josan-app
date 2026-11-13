// FAUTE-A2-partiels-33 (audit 13.11, mineure) — « LN fehlt » vise LA Schicht sans LN, pas la première du jour.
// Monde inventé ; la semaine est simulée (weekEinsaetze rend la liste donnée).
import { describe, it, expect, vi } from "vitest";
vi.mock("../../lib/woche.js", () => ({ weekEinsaetze: (w) => (w && w.eins) || [] }));
const { lnZiel } = await import("../../modules/ma/lnZiel.js");

const W = [{ tag: "KW46", eins: [
  { tag: 2, block: 0, name: "Test MA", baustelle: "Früh", funktion: "SA", ln: true },
  { tag: 2, block: 3, name: "Test MA", baustelle: "Spät", funktion: "SA", ln: false },
  { tag: 2, block: 1, name: "Autre", baustelle: "Spät", funktion: "SA" },
] }];

describe("FAUTE-A2-partiels-33 · lien LN fehlt avec deux Schichten le même jour", () => {
  it("par la Baustelle et la Funktion de la ligne : le bloc 3", () => {
    expect(lnZiel(W, { weekTag: "KW46", tag: 2, baustelle: "Spät", funktion: "SA" }, "Test MA")).toEqual({ wi: 0, block: 3, tag: 2 });
  });
  it("par le bloc quand la ligne le porte", () => {
    expect(lnZiel(W, { weekTag: "KW46", tag: 2, block: 3 }, "Test MA").block).toBe(3);
  });
  it("sans indice : la Schicht sans LN", () => {
    expect(lnZiel(W, { weekTag: "KW46", tag: 2 }, "Test MA").block).toBe(3);
  });
  it("témoins : semaine inconnue → null ; personne absente ce jour → block null", () => {
    expect(lnZiel(W, { weekTag: "KW1", tag: 2 }, "Test MA")).toBeNull();
    expect(lnZiel(W, { weekTag: "KW46", tag: 4 }, "Test MA")).toEqual({ wi: 0, block: null, tag: 4 });
  });
});
