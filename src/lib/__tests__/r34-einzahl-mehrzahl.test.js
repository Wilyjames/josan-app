// R34 (27.10.2026) · O11 — Meldungs- und Buchtexte schrieben bei EINEM Stück
// die Mehrzahl: „1 Schichten“ (Einsatzleitungs-Buch, Koordination),
// „1 Tage auseinander“ (Kraftstoff-Plausibilität), „1 Nächte“ (Unterkunft),
// „für 1 Tage“ (Tankgeld), „1 Tage stillgelegt“ (Fuhrpark-Effizienz).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { anzahlText } from "../format.js";
import { naechteRechnen } from "../../modules/unterkunft/entscheidung.js";
import { plausibilitaet } from "../../modules/kraftstoff/plausibilitaet.js";
import { meldungPrioritaet } from "../aktionen.js";

describe("R34 · Einzahl bei 1", () => {
  it("anzahlText", () => {
    expect(anzahlText(1, "Schicht", "Schichten")).toBe("1 Schicht");
    expect(anzahlText(0, "Schicht", "Schichten")).toBe("0 Schichten");
    expect(anzahlText(3, "Tag", "Tage")).toBe("3 Tage");
  });
  it("Unterkunft: Nachtschicht an 1 Tag → „1 Nacht“; Tagschicht 1 Tag → „1 Tag − 1 = 0 Nächte“", () => {
    expect(naechteRechnen({ tage: 1, nachtSchicht: true }).teile[0].formel).toMatch(/^1 Nacht \(Nachtschicht/);
    expect(naechteRechnen({ tage: 1 }).teile[0].formel).toBe("1 Tag − 1 = 0 Nächte");
    expect(naechteRechnen({ tage: 3 }).teile[0].formel).toBe("3 Tage − 1 = 2 Nächte");
  });
  it("Kraftstoff: Beleg einen Tag neben der Schicht → „1 Tag auseinander“", () => {
    const r = plausibilitaet({ betrag: 20 }, { belegDatum: "2026-10-07", schichtDatum: "2026-10-08" }, { belegTageMax: 0 });
    const texte = JSON.stringify(r);
    expect(texte).toContain("1 Tag auseinander");
    expect(texte).not.toContain("1 Tage");
  });
  it("Bücher und Kacheln nutzen den Helfer", () => {
    expect(readFileSync("src/modules/dokumentation/buecher/einsatzleitung.js", "utf8")).toContain('anzahlText(aktiv.length, "Schicht", "Schichten")');
    expect(readFileSync("src/modules/koordination/logic.js", "utf8")).toContain('haupt: anzahlText(num(ez.schichten), "Schicht", "Schichten")');
    expect(readFileSync("src/modules/fuhrpark/effizienz.js", "utf8")).toContain('anzahlText(stillstand, "Tag", "Tage")');
    expect(readFileSync("src/modules/unterkunft/tankgeld.js", "utf8")).toContain('Tank für ${anzahlText(t, "Tag", "Tage")}');
  });
  it("Meldung einen Tag überfällig → „1 Tag überfällig“", () => {
    const r = meldungPrioritaet({ faelligAm: "2026-10-26" }, { heute: "2026-10-27" });
    expect(JSON.stringify(r)).toContain("1 Tag überfällig");
    expect(JSON.stringify(r)).not.toContain("1 Tage");
  });
  it("LN-, Lohn- und Einsatzleitungs-Buch, Dokument-Ablauf nutzen die Einzahl", () => {
    expect(readFileSync("src/modules/dokumentation/buecher/ln.js", "utf8")).toContain('${anzahlText(alter, "Tag", "Tage")} nach dem Einsatz');
    expect(readFileSync("src/modules/dokumentation/buecher/lohn.js", "utf8")).toContain('${anzahlText(A.vmaTage, "Tag", "Tage")}');
    expect(readFileSync("src/modules/dokumentation/buecher/einsatzleitung.js", "utf8")).toContain('Kein Leistungsnachweis, ${anzahlText(tage, "Tag", "Tage")}');
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain('`noch ${dl} ${dl===1?"Tag":"Tage"}`');
  });
});
