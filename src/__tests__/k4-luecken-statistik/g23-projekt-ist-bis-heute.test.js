// K4-Lücke G23 (Audit 25 #2) — le Ist d'un projet s'arrête à aujourd'hui.
// Vorher : une Schicht de juin 2027 entrait en « Verbraucht » (450 €), dans
// les candidats Nachtrag et dans le PDF client. Nachher : elle va en
// « Plan-Vorschau », à part.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { projektIst, nachtragKandidaten } from "../../modules/projekte/logic.js";
import { woche, projekt } from "./_welt.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const vergangen = woche({ tag: "10.08-16.08.26", monday: "2026-08-10" });
const kuenftig = woche({ tag: "07.06-13.06.27", monday: "2027-06-07" });

describe("G23 · Ist nur bis heute", () => {
  it("eine künftige Schicht zählt nicht als verbraucht, sondern als Plan-Vorschau", () => {
    const ist = projektIst({ weeks: [vergangen, kuenftig], projekt, katalogKunde: {}, bis: "2026-10-30" });
    expect(ist.schichten).toBe(1);
    expect(ist.gesamtStunden).toBe(7.5);
    expect(ist.verbraucht).toBe(450);              // vorher 900
    expect(ist.planVorschau).toEqual({ schichten: 1, stunden: 7.5, verbraucht: 450 });
    expect(ist.material.ATWS).toBe(2);             // vorher 4 : le matériel à venir n'est pas sorti
    expect(ist.perioden.jahr.map((p) => p.key)).toEqual(["2026"]);
  });
  it("die Nachtrag-Kandidaten lesen nur das Erbrachte", () => {
    const p = { ...projekt, sollStunden: { 100: 7.5 } };
    const ist = projektIst({ weeks: [vergangen, kuenftig], projekt: p, katalogKunde: {}, bis: "2026-10-30" });
    expect(nachtragKandidaten({ projekt: p, ist, katalogKunde: {} }).filter((k) => k.typ === "stunden")).toEqual([]);
  });
  it("heute selbst zählt mit (Grenze einschließlich)", () => {
    const ist = projektIst({ weeks: [vergangen], projekt, katalogKunde: {}, bis: "2026-08-10" });
    expect(ist.verbraucht).toBe(450);
    expect(ist.planVorschau.schichten).toBe(0);
  });
  it("Projektschirm und Projektbuch geben die Grenze (Berliner Tag) mit", () => {
    const schirm = lies("src/modules/projekte/components/ProjekteBereich.jsx");
    expect(schirm).toMatch(/projektIst\(\{ weeks, projekt, katalogKunde: katalog, bis: heuteBerlin \}\)/);
    expect(schirm).toMatch(/const heuteBerlin = berlinTag\(new Date\(\)\)/);
    expect(schirm).toMatch(/Plan-Vorschau/);
    expect(lies("src/modules/dokumentation/buecher/projekte.js")).toMatch(/katalogKunde: kataloge\[p\.kunde\] \|\| \{\}, bis: berlinTag\(jetzt\)/);
  });
});
