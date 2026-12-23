// R34 (27.10.2026, Entscheid Koordinator a) · Die Lohn-CSVs (Lohn-Monat,
// Verlauf, Lohn-Grundlage, Kosten/Erlöse) gingen ohne UTF-8-BOM hinaus: Excel
// liest sie dann als ANSI, „Müller“ wird „MÃ¼ller“. Der BOM kommt nur in die
// heruntergeladene Datei; DATEV-Dateien bleiben ohne BOM (Import-Verträglichkeit).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { csvMitBom, lohnDateiname } from "../brand.js";

const bytes = (s) => new TextEncoder().encode(s);
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("R34 · UTF-8-BOM für Excel-lesbare Lohn-CSVs", () => {
  it("Lohn-Monat: Datei beginnt mit EF BB BF, Umlaute als UTF-8", () => {
    const name = lohnDateiname("Lohn", "monat", "2026-10");
    const b = bytes(csvMitBom(name, "Mitarbeiter;Brutto\nJürgen Müller;1.234,50\n"));
    expect([...b.slice(0, 3)]).toEqual([0xEF, 0xBB, 0xBF]);
    const text = new TextDecoder("utf-8").decode(b.slice(3));
    expect(text).toContain("Jürgen Müller");
  });
  it("DATEV-Dateien bleiben ohne BOM, Text unverändert", () => {
    const name = lohnDateiname("DATEV_Lohn", "monat", "2026-10");
    expect(name).toMatch(/DATEV/);
    expect(csvMitBom(name, "Personalnummer;Name\n")).toBe("Personalnummer;Name\n");
  });
  it("der Download in LohnBereich und die zwei Exporte in App.jsx tragen den BOM", () => {
    const lb = lies("../../../modules/lohn/components/LohnBereich.jsx");
    expect(lb).toContain("new Blob([csvMitBom(name, text)]");
    const app = lies("../../../legacy/App.jsx");
    expect(app).toContain('downloadText(lohnDateiname("Lohn","grundlage",mk),"\\uFEFF"+out,"text/csv")');
    expect(app).toContain('.csv`,"\\uFEFF"+csvDeutsch(out),"text/csv")');   // A6 23.12 : et des nombres allemands
    // DATEV in App.jsx unverändert ohne BOM
    expect(app).toMatch(/downloadText\(lohnDateiname\("DATEV_Lohn","grundlage",mk\),out,"text\/csv"\)/);
  });
});
