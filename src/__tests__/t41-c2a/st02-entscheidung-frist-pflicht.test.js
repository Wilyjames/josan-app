// ============================================================
//  ST-02 (train 41, couloir C2a, QCM K20.15) — « Échéance obligatoire, effet
//  attendu facultatif », sous read_from["statistik.entscheidung_frist_pflicht"].
//  AUS : la porte d'avant (problème, mesure, responsable, Baustelle).
//  EIN : une mesure sans Frist est refusée ; le potentiel reste facultatif ;
//  l'écran dit « Frist (Pflicht) ». Monde inventé.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { entscheidungFehler, entscheidungFristPflichtAn, ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER } from "../../modules/statistik/wirtschaft.js";

const E = { problem: "Diesel zu hoch", massnahme: "Route ändern", verantwortlich: "dispo", baustelle: "BAU-TEST" };
const EIN = () => _readFromFuerBank({ [ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER]: "an" });
afterEach(() => _readFromFuerBank(null));

describe("ST-02 · Frist Pflicht à la décision", () => {
  it("le nom de l'interrupteur", () => expect(ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER).toBe("statistik.entscheidung_frist_pflicht"));

  it("AUS : une mesure sans Frist entre, comme avant", () => {
    _readFromFuerBank({});
    expect(entscheidungFristPflichtAn()).toBe(false);
    expect(entscheidungFehler(E)).toBeNull();
    expect(entscheidungFehler({ ...E, verantwortlich: "" })).toBe("Verantwortlicher ist Pflicht (Regel 14)");
  });

  it("EIN : sans Frist, refusée avec le motif ; avec Frist, elle entre sans potentiel chiffré", () => {
    EIN();
    expect(entscheidungFehler(E)).toBe("Frist ist Pflicht (K20.15)");
    expect(entscheidungFehler({ ...E, frist: "   " })).toBe("Frist ist Pflicht (K20.15)");
    expect(entscheidungFehler({ ...E, frist: "2026-12-01" })).toBeNull();
    expect(entscheidungFehler({ ...E, frist: "2026-12-01", potenzialKosten: 0, potenzialErloes: 0 })).toBeNull();
  });

  it("EIN : les autres obligations passent avant, dans le même ordre", () => {
    EIN();
    expect(entscheidungFehler({ ...E, problem: "" })).toBe("Problem ist Pflicht");
    expect(entscheidungFehler({ ...E, baustelle: "" })).toBe("Baustelle ist Pflicht");
  });

  it("l'écran : les deux champs Frist disent Pflicht seulement sous EIN", () => {
    const src = readFileSync(new URL("../../modules/statistik/components/WirtschaftCockpit.jsx", import.meta.url), "utf8");
    expect(src.split('<label>{tt(entscheidungFristPflichtAn() ? "Frist (Pflicht)" : "Frist")}').length - 1).toBe(2);
  });
});
