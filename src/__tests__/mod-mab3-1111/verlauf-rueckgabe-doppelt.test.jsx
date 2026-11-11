// MOD-MAB3 11 (n° 14) · une Rückgabe acceptée cachait dans « Mein Verlauf » TOUTES les lignes « zurückgebracht » du même article
// sur le même chantier — aussi un retour au comptoir sans rapport. Elle ne cache plus que SA ligne (l'écriture que l'acceptation pose).
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { setDemo } from "../../lib/storage.js";
import { rueckgabeDoppelt } from "../../modules/maB3/verlaufFenster.js";

const inventar = [{ id: "a1", name: "Prüflampe", kategorie: "sonstiges", einheit: "Stück", bestand: 20 }];
const bewegungen = [
  { id: "b1", typ: "ausgabe", artikelId: "a1", menge: 5, baustelle: "BS-1", empfaenger: "MA-90", empfaengerId: "ma-90", wer: "Lager", ts: "2026-11-03T08:00:00Z" },
  { id: "b2", typ: "rueckgabe", artikelId: "a1", menge: 1, baustelle: "BS-1", wer: "MA-90", ts: "2026-11-04T08:00:00Z" },   // am Tresen zurück, ohne Prüfung
  { id: "b3", typ: "rueckgabe", artikelId: "a1", menge: 2, baustelle: "BS-1", wer: "MA-90", ts: "2026-11-05T09:00:00Z", quelle: "rueckgabe_pruefung", rueckgabeId: "r1" },
];
const rueckgaben = [{ id: "r1", artikelId: "a1", menge: 2, baustelle: "BS-1", maId: "ma-90", maName: "MA-90", status: "akzeptiert", createdAt: "2026-11-05T08:00:00Z", pruefTs: "2026-11-05T09:00:00Z", pruefer: "Lager-T" }];
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => ({ laedt: false, inventar, bewegungen, rueckgaben }) }));
vi.mock("../../modules/material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
beforeAll(() => { setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-06T09:00:00Z")); });
afterAll(() => vi.useRealTimers());

describe("Verlauf : die akzeptierte Rückgabe verdeckt nur ihre eigene Zeile", () => {
  const akz = { id: "pruefung:r1", typ: "pruefung", status: "akzeptiert", artikelId: "a1", baustelle: "BS-1" };
  it("rueckgabeDoppelt : die Buchung der Prüfung ja, der Tresen nein, Storno nein, eine andere Prüfung nein", () => {
    expect(rueckgabeDoppelt(bewegungen[2], [akz])).toBe(true);
    expect(rueckgabeDoppelt(bewegungen[1], [akz])).toBe(false);
    expect(rueckgabeDoppelt({ typ: "rueckgabe", quelle: "storno", artikelId: "a1", baustelle: "BS-1" }, [akz])).toBe(false);
    expect(rueckgabeDoppelt({ ...bewegungen[2], rueckgabeId: "r9" }, [akz])).toBe(false);
    expect(rueckgabeDoppelt(bewegungen[2], [{ ...akz, status: "abgelehnt" }])).toBe(false);
    expect(rueckgabeDoppelt(bewegungen[0], [akz])).toBe(false);
  });
  it("Altbuchung ohne rueckgabeId : die bisherige Regel (gleicher Artikel, gleiche Baustelle)", () => {
    const alt = { typ: "rueckgabe", quelle: "rueckgabe_pruefung", artikelId: "a1", baustelle: "BS-1" };
    expect(rueckgabeDoppelt(alt, [akz])).toBe(true);
    expect(rueckgabeDoppelt({ ...alt, baustelle: "BS-2" }, [akz])).toBe(false);
  });
  it("Schirm : mitgenommen, zurückgebracht (Tresen) und « Rückgabe akzeptiert » — drei Zeilen, nicht zwei, nicht vier", async () => {
    const { default: MaterialMa } = await import("../../modules/maB3/MaterialMa.jsx");
    const h = renderToStaticMarkup(<MaterialMa maName="MA-90" maId="ma-90" weeks={[]} />);
    const verl = h.slice(h.indexOf("Mein Verlauf"));
    expect(h).toContain("Mein Verlauf (3)");
    expect((verl.match(/>zurückgebracht</g) || []).length).toBe(1);
    expect((verl.match(/>Rückgabe akzeptiert</g) || []).length).toBe(1);
    expect((verl.match(/>mitgenommen</g) || []).length).toBe(1);
  });
});
