// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln M3 — ré-importer la Mengenermittlung effaçait la Rechnungs-Nr. posée à la
//  main sur un LN importé (« LN 1 | Rechnung 26020 » → « LN 1 | ohne Rechnung »). Désormais la fusion se fait par le
//  libellé : Mengen du nouveau fichier, Rechnungs-Nr. et Datum de l'app gardés. ROUGE sur b3166c1009, VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { loseZusammenfuehren } from "../lvImport.js";

const pos = [{ nr: "1.1", kurztext: "[h] Einsatz", preis: 40, mengeLV: 100, mengeNT: 0 }];
const los = (abrufe) => ({ id: "los_P-AUD-1", projektNr: "P-AUD-1", titel: "Los 1", positionen: pos, abrufe, rechnungsSchluessel: [] });

describe("audit 10.11 ln M3 — la ré-importation garde ce qui a été posé à la main", () => {
  it("LN 1 garde sa Rechnung 26020 et sa date ; LN 2 arrive ; les Mengen suivent le fichier", () => {
    const alt = [los([{ ln: "LN 1", ausImport: true, rechnungNr: "26020", datum: "2026-11-09", mengen: { "1.1": 80 } }])];
    const neu = [los([{ ln: "LN 1", ausImport: true, rechnungNr: "", datum: null, mengen: { "1.1": 82 } },
      { ln: "LN 2", ausImport: true, rechnungNr: "", datum: null, mengen: { "1.1": 5 } }])];
    const f = loseZusammenfuehren(alt, neu)[0];
    expect(f.abrufe.map((a) => [a.ln, a.rechnungNr, a.datum, a.mengen["1.1"]])).toEqual([
      ["LN 1", "26020", "2026-11-09", 82], ["LN 2", "", null, 5]]);
  });
  it("un LN que le nouveau fichier n'a plus disparaît (le fichier fait foi pour ses lignes) ; les LN saisis dans l'app restent", () => {
    const alt = [los([{ ln: "LN 9", rechnungNr: "RE-9", mengen: { "1.1": 1 } }, { ln: "LN 3", ausImport: true, rechnungNr: "RE-3", mengen: { "1.1": 2 } }])];
    const f = loseZusammenfuehren(alt, [los([{ ln: "LN 1", ausImport: true, rechnungNr: "", mengen: { "1.1": 3 } }])])[0];
    expect(f.abrufe.map((a) => [a.ln, a.rechnungNr])).toEqual([["LN 9", "RE-9"], ["LN 1", ""]]);
  });
  it("une Rechnungs-Nr. venue du fichier l'emporte", () => {
    const alt = [los([{ ln: "LN 1", ausImport: true, rechnungNr: "26020", mengen: { "1.1": 80 } }])];
    const f = loseZusammenfuehren(alt, [los([{ ln: "LN 1", ausImport: true, rechnungNr: "26099", mengen: { "1.1": 80 } }])])[0];
    expect(f.abrufe[0].rechnungNr).toBe("26099");
  });
});
