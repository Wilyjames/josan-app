// G4 (T42, C6b) — forme (b) décidée par M4 : zahlReiter = { [bereichId]: [ { seg, n }, … ] }, liste ordonnée ; la pastille
// montre la somme des n, le clic ouvre le premier seg qui a n > 0. L'appelant FahrgemeinschaftBereich la passe à la porte
// ModulBereiche SEULEMENT sous le Schalter `ui:bereich_pastille_ziel` AN. AUS (Standard) : les props d'hier.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { FG_BEREICHE } from "../../modules/fahrgemeinschaft/fgBereiche.js";
import { _readFromFuerBank, schalterAn } from "../../data/backendFlag.js";

const SRC = readFileSync("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "utf8");
const { fgZahlReiter } = await import("../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx");
afterEach(() => _readFromFuerBank(null));
const summe = (l) => l.reduce((a, x) => a + x.n, 0);
const erster = (l) => (l.find((x) => x.n > 0) || {}).seg || null;

describe("G4 · forme (b) : la pastille d'un Bereich FG mène à l'onglet du compte", () => {
  it("la forme : pour chaque Bereich compté, une liste ordonnée de { seg, n }", () => {
    const z = fgZahlReiter(3, 1);
    expect(z).toEqual({ planen: [{ seg: "vorschlaege", n: 3 }], probleme: [{ seg: "probleme", n: 1 }] });
    for (const [id, liste] of Object.entries(z)) {
      const b = FG_BEREICHE.find((x) => x.id === id);
      expect(b, id).toBeTruthy();
      for (const { seg } of liste) expect(b.segs, `${id} → ${seg}`).toContain(seg);
    }
  });
  it("la somme des n est le compte d'aujourd'hui (la pastille ne change pas de chiffre)", () => {
    const z = fgZahlReiter(3, 2);
    expect(summe(z.planen)).toBe(3);
    expect(summe(z.probleme)).toBe(2);
    expect(SRC).toContain("zahlen={{ planen: tagVorschlaege, probleme: offeneProbleme }}");
  });
  it("le clic ouvre le premier seg qui a n > 0 ; à 0, aucun", () => {
    expect(erster(fgZahlReiter(3, 1).probleme)).toBe("probleme");
    expect(erster(fgZahlReiter(0, 0).planen)).toBe(null);
    expect(fgZahlReiter(undefined, "x")).toEqual({ planen: [{ seg: "vorschlaege", n: 0 }], probleme: [{ seg: "probleme", n: 0 }] });
  });
  it("AUS : la porte ne reçoit pas zahlReiter (props d'hier)", () => {
    _readFromFuerBank(null);
    expect(schalterAn("ui:bereich_pastille_ziel")).toBe(false);
    expect(SRC).toContain('{...((() => { try { return schalterAn("ui:bereich_pastille_ziel"); } catch { return false; } })() ? { zahlReiter: fgZahlReiter(tagVorschlaege, offeneProbleme) } : {})}');
  });
  it("AN : le Schalter se lit « an »", () => {
    _readFromFuerBank({ "ui:bereich_pastille_ziel": "an" });
    expect(schalterAn("ui:bereich_pastille_ziel")).toBe(true);
  });
});
