// MOD-MAB3 8 (n° 9) · l'en-tête optionnel de Tank et Material portait les valeurs de la maquette : « Mo., 09.11.2026 », « 5 », « 13 ».
// Il dit maintenant le jour de Berlin, les initiales de la personne, et ne montre une pastille que pour un vrai compteur.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { setDemo } from "../../lib/storage.js";
import { kopfDatum, kopfKuerzel, kopfGlocke } from "../../modules/maB3/kopfWerte.js";

vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => ({ laedt: false, inventar: [], bewegungen: [], rueckgaben: [] }) }));
vi.mock("../../modules/material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
vi.mock("../../modules/kraftstoff/hooks.js", () => ({ useKraftstoff: () => ({ laedt: false, anfragen: [], saldo: 0, bewegungen: [] }), useFahrzeuge: () => ({ fahrzeuge: [] }) }));
vi.mock("../../modules/maB3/useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../modules/kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../modules/kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, wochen: null, laedt: false, fehler: false, w: null, z: null }) }));
beforeAll(() => { setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-31T23:30:00Z")); });   // Berlin : Fr., 01.01.2027 00:30
afterAll(() => vi.useRealTimers());

describe("Kopf : echte Werte", () => {
  it("kopfDatum : der Berliner Tag, auch um Mitternacht des Jahreswechsels", () => {
    expect(kopfDatum(new Date("2026-11-09T09:00:00Z"))).toBe("Mo., 09.11.2026");
    expect(kopfDatum(new Date("2026-12-31T23:30:00Z"))).toBe("Fr., 01.01.2027");
    expect(kopfDatum(new Date("kaputt"))).toMatch(/^\S+\., \d{2}\.\d{2}\.\d{4}$/);
  });
  it("kopfKuerzel und kopfGlocke", () => {
    expect(kopfKuerzel("Erika Musterfrau")).toBe("EM");
    expect(kopfKuerzel("  anna-lena  von testberg ")).toBe("AT");
    expect(kopfKuerzel("Ömer")).toBe("Ö");
    expect(kopfKuerzel("")).toBe(""); expect(kopfKuerzel(null)).toBe("");
    expect([kopfGlocke(0), kopfGlocke(-2), kopfGlocke("x"), kopfGlocke(undefined), kopfGlocke(3), kopfGlocke("7"), kopfGlocke(140)]).toEqual(["", "", "", "", "3", "7", "99+"]);
  });
  it("Material mit Kopf : Datum von heute, Kürzel der Person, keine erfundene Pastille", async () => {
    const { default: MaterialMa } = await import("../../modules/maB3/MaterialMa.jsx");
    const h = renderToStaticMarkup(<MaterialMa mitKopf maName="Erika Musterfrau" maId="ma-90" weeks={[]} />);
    expect(h).toContain("Fr., 01.01.2027");
    expect(h).not.toContain("09.11.2026");
    expect(h).toContain('<span class="mx-av">EM</span>');
    expect(h).not.toContain("mx-dotn");
    expect(renderToStaticMarkup(<MaterialMa mitKopf glockeZahl={4} maName="Erika Musterfrau" maId="ma-90" weeks={[]} />)).toContain('<i class="mx-dotn">4</i>');
    expect(renderToStaticMarkup(<MaterialMa maName="Erika Musterfrau" maId="ma-90" weeks={[]} />)).not.toContain("mx-top");
  });
  it("Tank mit Kopf : dasselbe", async () => {
    const { default: TankMa } = await import("../../modules/maB3/TankMa.jsx");
    const h = renderToStaticMarkup(<TankMa mitKopf me={{ id: "ma-90", name: "Erika Musterfrau" }} name="E. M." />);
    expect(h).toContain("Fr., 01.01.2027");
    expect(h).toContain('<span class="mx-av">EM</span>');
    expect(h).not.toContain("mx-dotn");
    expect(h).not.toContain(">13<");
  });
});
