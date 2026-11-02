// ============================================================
//  r33 · VERWALTUNG › Dokumente & Befähigungen, Profil Qualitätsmanagement.
//
//  Gemessen im Browser (Demo-Welt, 27.10.2026): die Übersicht zeigte dem QM
//  « 🔒 G25-Untersuchung », « 🔒 Bahnarzt-Untersuchung » als Spalten, je
//  Mitarbeiter mit Datum — Gesundheitsdaten je Person. Inhaber: QM sieht alles
//  OHNE Gesundheit; Gesundheit nur mit personal.gesundheit_lesen. Die Maske
//  (medizinmaske.js, QM1) existierte, war aber nirgends verdrahtet.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { medizinSicht, liestGesundheit, typenMaskiert } from "../medizinSicht.js";
import { MEDIZIN_MASKE_TEXT } from "../medizinmaske.js";

const TYPEN = [
  { id: "t1", name: "G25-Untersuchung (Fahr-/Steuertätigkeit)", kategorie: "medizinisch" },
  { id: "t2", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" },
  { id: "t3", name: "Führerschein", kategorie: "schein" },
];
const vw = { dokumentTypen: TYPEN, maDokumente: [{ id: "d1", typId: "t1", mitarbeiterId: "m1", ablaufAm: "2027-11-01" }] };

describe("wer die Untersuchungsart lesen darf", () => {
  it("Administrator, Geschäftsführung, Verwaltung: ja — QM und alle anderen: nein", () => {
    for (const r of ["master", "chefin", "verwaltung"]) expect(liestGesundheit(r), r).toBe(true);
    for (const r of ["qm", "teamleiter", "einsatzleiter", "lohn", "", null]) expect(liestGesundheit(r), String(r)).toBe(false);
  });
});

describe("die Sicht des QM", () => {
  const sicht = medizinSicht(vw, "qm");

  it("medizinische Typen heißen « Pflichtuntersuchung », die übrigen bleiben", () => {
    const namen = sicht.dokumentTypen.map((t) => t.name);
    expect(namen).toEqual([MEDIZIN_MASKE_TEXT, MEDIZIN_MASKE_TEXT, "Führerschein"]);
    expect(JSON.stringify(sicht.dokumentTypen)).not.toMatch(/G25|Bahnarzt/);
  });

  it("Datum und Dokumente bleiben unverändert (die Frist ist, was der QM braucht)", () => {
    expect(sicht.maDokumente).toBe(vw.maDokumente);
    expect(sicht.dokumentTypen.map((t) => t.id)).toEqual(["t1", "t2", "t3"]);
  });

  it("die Verwaltung sieht unverändert", () => {
    expect(medizinSicht(vw, "verwaltung")).toBe(vw);
    expect(medizinSicht(vw, "master")).toBe(vw);
  });

  it("dieselbe Liste ergibt dieselbe maskierte Liste (keine Neuberechnung je Rendern)", () => {
    expect(typenMaskiert(TYPEN)).toBe(typenMaskiert(TYPEN));
    expect(medizinSicht(vw, "qm").dokumentTypen).toBe(medizinSicht(vw, "qm").dokumentTypen);
  });

  it("der Schirm « Dokumente » bekommt die maskierte Sicht", () => {
    const ECRAN = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(ECRAN).toContain("<DokumenteTab vw={medizinSicht(vw, rolle)}");
  });
});
