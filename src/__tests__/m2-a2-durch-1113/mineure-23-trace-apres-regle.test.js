// FAUTE-A2-partiels-23 (mineure, audit 13.11) — mois clos : la ligne `korrektur_*`
// du Verlauf partait AVANT les règles qui pouvaient encore refuser (durée de
// l'Ist-Zeit ; motif de l'Anwesenheit). Un refus laissait une correction fantôme.
// Banc de lecture du source (méthode « lies ») : l'ordre est la faute.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const PK = readFileSync(new URL("../../modules/durchfuehrung/components/PraesenzKontrolle.jsx", import.meta.url), "utf8").replace(/\r\n/g, "\n");

describe("FAUTE-A2-partiels-23 · pas de trace de correction avant le refus", () => {
  it("Ist-Zeit : istDauerPruefung est jugée AVANT la porte du mois clos", () => {
    const i = PK.indexOf("const pr = istDauerPruefung(");
    const j = PK.indexOf('korrekturFreigabe(g, { feld: "ist_" + feld');
    expect(i, "garde de durée trouvée").toBeGreaterThan(0);
    expect(j, "porte du mois clos trouvée").toBeGreaterThan(0);
    expect(i).toBeLessThan(j);
  });
  it("Anwesenheit : la règle du motif juge DANS la porte, avant logEreignis", () => {
    const porte = PK.slice(PK.indexOf("const korrekturFreigabe = async"), PK.indexOf("return grund || true;"));
    const p = porte.indexOf("was.pruefen(grund)");
    const l = porte.indexOf("await logEreignis(");
    expect(p, "la porte lit pruefen").toBeGreaterThan(0);
    expect(p).toBeLessThan(l);
    expect(PK).toContain("pruefen: (phrase) => praesenzGrundFehler(s, grund || phrase)");
  });
});
