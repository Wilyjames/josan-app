// A4 (25.12.2026) — eine Bestellung, die schon bei den Aufgaben des Materials steht, kommt nicht ein zweites Mal. Alles erfunden.
import { describe, expect, it } from "vitest";
import { bestelltAus, bestelltLesen } from "../bestellt.js";

const T = (titel, r = {}) => ({ titel, besitzerRolle: "material", status: "offen", ...r }), Z = "2 × Prüflampe für Musterstadt Nord, bis 27.12.2026";
describe("schon bestellt", () => {
  it("die Zeile im Titel oder in der Liste zählt, egal wer sie vorgemerkt hat", () => {
    expect(bestelltAus([T(`Bestellen: ${Z}`)])(Z)).toBe(true); expect(bestelltAus([T(`Nachbestellen: ${Z}`)])(Z)).toBe(true); expect(bestelltAus([T("Bestellen: 2 Artikel aus dem Sicherungsplan", { beschreibung: `1 × Prüfzaun für Musterdorf\n${Z}` })])(Z)).toBe(true);
    expect(bestelltAus([T(`Bestellen: ${Z}`)])("2 × Prüflampe für Musterstadt Nord, bis 30.12.2026")).toBe(true);
  });
  it("andere Baustelle, mehr Bedarf, erledigt oder bei jemand anderem : es ist neu", () => {
    const f = bestelltAus([T(`Bestellen: ${Z}`)]); expect(f("2 × Prüflampe für Musterdorf, bis 27.12.2026")).toBe(false); expect(f("3 × Prüflampe für Musterstadt Nord, bis 27.12.2026")).toBe(false); expect(f("1,5 × Prüflampe für Musterstadt Nord")).toBe(true);
    for (const r of [{ status: "erledigt" }, { status: "storniert" }, { besitzerRolle: "fuhrpark" }]) expect(bestelltAus([T(`Bestellen: ${Z}`, r)])(Z)).toBe(false);
  });
  it("Aufgaben nicht gelesen : die Bestellung geht wie sonst", async () => { expect((await bestelltLesen(async () => { throw new Error("weg"); }))(Z)).toBe(false); expect((await bestelltLesen(async () => ({ uebersicht: async () => ({ leseFehler: true, todos: [T(`Bestellen: ${Z}`)] }) })))(Z)).toBe(false); });
});
