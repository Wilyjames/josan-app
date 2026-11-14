// G4 (T42, C6b) — l'appelant FahrgemeinschaftBereich passe à la porte ModulBereiche l'onglet qui porte le compte de chaque
// pastille (`zahlReiter`), SEULEMENT sous le Schalter `ui:bereich_pastille_ziel` AN. AUS (Standard) : les props d'hier.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { FG_BEREICHE } from "../../modules/fahrgemeinschaft/fgBereiche.js";
import { _readFromFuerBank, schalterAn } from "../../data/backendFlag.js";

const SRC = readFileSync("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", "utf8");
const { FG_ZAHL_REITER } = await import("../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx");
afterEach(() => _readFromFuerBank(null));

describe("G4 · la pastille d'un Bereich FG mène à l'onglet du compte", () => {
  it("chaque pastille comptée nomme un onglet de SON Bereich", () => {
    expect(FG_ZAHL_REITER).toEqual({ planen: "vorschlaege", probleme: "probleme" });
    for (const [id, seg] of Object.entries(FG_ZAHL_REITER)) {
      const b = FG_BEREICHE.find((x) => x.id === id);
      expect(b, id).toBeTruthy();
      expect(b.segs, id).toContain(seg);
    }
  });
  it("les pastilles comptées sont exactement celles de `zahlen`", () => {
    expect(SRC).toContain("zahlen={{ planen: tagVorschlaege, probleme: offeneProbleme }}");
  });
  it("AUS : la porte ne reçoit pas zahlReiter (props d'hier)", () => {
    _readFromFuerBank(null);
    expect(schalterAn("ui:bereich_pastille_ziel")).toBe(false);
    expect(SRC).toContain('{...((() => { try { return schalterAn("ui:bereich_pastille_ziel"); } catch { return false; } })() ? { zahlReiter: FG_ZAHL_REITER } : {})}');
  });
  it("AN : le Schalter se lit « an », et l'appelant passe alors zahlReiter", () => {
    _readFromFuerBank({ "ui:bereich_pastille_ziel": "an" });
    expect(schalterAn("ui:bereich_pastille_ziel")).toBe(true);
    expect(SRC).toMatch(/\? \{ zahlReiter: FG_ZAHL_REITER \} : \{\}/);
  });
});
