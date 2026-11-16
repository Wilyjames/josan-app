// rev-mab3 · P004-06 (reste, routé par le coordinateur) : « Noch bei mir » de maB3 retranchait les remises en route par SA copie de la
// règle, sans l'arrondi de la règle unique (material/logic.js meinMaterialOhneUnterwegs, Correctifs G3) : 0,3 m chez lui dont 0,2 m remis en dépôt
// sans réponse → « 0.09999999999999998 m » sur la carte. Attendu : la règle unique, « 0.1 m », et les mêmes positions que meinMaterialOhneUnterwegs.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
import MaterialMa from "../MaterialMa.jsx";
import { meinMaterialOhneUnterwegs } from "../../material/logic.js";

const jetzt = new Date().toISOString();
const inventar = [{ id: "kab", name: "Kabel", einheit: "m", kategorie: "sonstiges", bestand: 10 }, { id: "lam", name: "Lampe", einheit: "Stück", kategorie: "sonstiges", bestand: 5 }];
const bewegungen = [
  { id: "b1", typ: "ausgabe", artikelId: "kab", baustelle: "BS-1", menge: 0.1, empfaenger: "MA-13", empfaengerId: "ma-13", ts: jetzt, empfangBestaetigt: true },
  { id: "b2", typ: "ausgabe", artikelId: "kab", baustelle: "BS-1", menge: 0.2, empfaenger: "MA-13", empfaengerId: "ma-13", ts: jetzt, uebergabeArt: "depot" },
  { id: "b3", typ: "ausgabe", artikelId: "lam", baustelle: "BS-1", menge: 2, empfaenger: "MA-13", empfaengerId: "ma-13", ts: jetzt, empfangBestaetigt: true },
];

describe("rev-mab3 · Noch bei mir = la règle unique", () => {
  it("0,3 m chez lui, 0,2 m en route : la carte dit 0.1 m, comme meinMaterialOhneUnterwegs", () => {
    MAT = { laedt: false, inventar, bewegungen, rueckgaben: [] };
    const regel = meinMaterialOhneUnterwegs(inventar, bewegungen, "MA-13", "ma-13");
    const h = renderToStaticMarkup(<MaterialMa maName="MA-13" maId="ma-13" />);
    const bei = h.slice(h.indexOf('id="mt-bei"'));
    expect(h).toContain("Noch bei mir (" + regel.length + ")");
    for (const m of regel) expect(bei).toContain(" · " + m.menge + " ");
    expect(regel.find((m) => m.artikelId === "kab").menge).toBe(0.1);   // la remise en route est bien retranchée
    expect(bei).toContain("Noch bei mir (2)");
    expect(bei).not.toContain("0.09999999999999998");
  });
});
