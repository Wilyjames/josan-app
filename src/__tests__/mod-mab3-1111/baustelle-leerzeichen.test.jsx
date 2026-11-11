// MOD-MAB3 2 · Eine Übergabe, deren Baustelle in der Bewegung ein Leerzeichen zu viel trägt (« BS-1 »+Leerzeichen, Altbestand),
// zählte in « Noch bei mir » und in der Pastille mit, obwohl sie noch nicht angenommen ist : meinMaterial bereinigt den
// Namen (clean), der Vergleich danach nahm den rohen. Welt erfunden.
import { describe, it, expect, vi, beforeAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { setDemo } from "../../lib/storage.js";
import { meinMaterialNetto } from "../../modules/maB3/meinNetto.js";

const inventar = [{ id: "a1", name: "Prüflampe", kategorie: "sonstiges", einheit: "Stück", bestand: 10 }];
const welt = (bs) => [{ id: "b1", typ: "ausgabe", artikelId: "a1", menge: 2, baustelle: bs, empfaenger: "MA-90", empfaengerId: "ma-90",
  uebergabeArt: "depot", ts: "2026-11-05T08:00:00Z", wer: "Lager", rueckgabeBis: "2026-11-20" }];
let MAT = { laedt: false, inventar, bewegungen: [], rueckgaben: [] };
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../modules/material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
beforeAll(() => setDemo(true));

describe("Übergabe unterwegs, Baustelle mit Leerzeichen", () => {
  it("Pastille (meinMaterialNetto) : sauber wie unsauber → nichts bei mir", () => {
    expect(meinMaterialNetto(inventar, welt("BS-1"), "MA-90", "ma-90")).toEqual([]);
    expect(meinMaterialNetto(inventar, welt("BS-1 "), "MA-90", "ma-90")).toEqual([]);
    expect(meinMaterialNetto(inventar, welt(" BS-1  "), "MA-90", "ma-90")).toEqual([]);
  });
  it("Schirm (MaterialMa) : die Übergabe hat ihre Karte, « Noch bei mir (0) »", async () => {
    const { default: MaterialMa } = await import("../../modules/maB3/MaterialMa.jsx");
    MAT = { laedt: false, inventar, bewegungen: welt("BS-1 "), rueckgaben: [] };
    const h = renderToStaticMarkup(<MaterialMa maName="MA-90" maId="ma-90" weeks={[]} toast={() => {}} />);
    expect(h).toContain("Übergabe am Einsatzort bestätigen (1)");
    expect(h).toContain("Noch bei mir (0)");
  });
  it("angenommen : die Position steht bei mir, mit ihrer Rückgabefrist — auch mit Leerzeichen", async () => {
    const { default: MaterialMa } = await import("../../modules/maB3/MaterialMa.jsx");
    const sauber = welt("BS-1").map((b) => ({ ...b, empfangBestaetigt: true }));
    const unsauber = welt("BS-1 ").map((b) => ({ ...b, empfangBestaetigt: true }));
    MAT = { laedt: false, inventar, bewegungen: sauber, rueckgaben: [] };
    const a = renderToStaticMarkup(<MaterialMa maName="MA-90" maId="ma-90" weeks={[]} toast={() => {}} />);
    MAT = { laedt: false, inventar, bewegungen: unsauber, rueckgaben: [] };
    const b = renderToStaticMarkup(<MaterialMa maName="MA-90" maId="ma-90" weeks={[]} toast={() => {}} />);
    expect(a).toContain("Noch bei mir (1)");
    expect(a).toContain("mx-due");
    expect(b).toContain("Noch bei mir (1)");
    expect(b).toContain("mx-due");
  });
});
