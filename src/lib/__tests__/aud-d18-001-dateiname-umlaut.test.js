// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D18-001 (suite).
//  La Dokumentation translittère déjà (« Qualitaetsmanagement ») ; les deux
//  autres fabriques de noms de fichier coupaient encore chaque Umlaut en « - » :
//  `lib/export/brand.js` (dateiName, lohnDateiname : « Hans-M-ller ») et
//  `verlauf/csv.js` (verlaufCsvDateiname). Une seule règle : `dateiSicher`.
// ============================================================
import { describe, it, expect } from "vitest";
import { dateiSicher } from "../format.js";
import { dateiName, lohnDateiname } from "../export/brand.js";
import { verlaufCsvDateiname } from "../../modules/verlauf/csv.js";
import { dateiTeil } from "../../modules/dokumentation/logic.js";

describe("AUD-D18-001 · un nom de fichier translittère ä/ö/ü/ß partout", () => {
  it("la règle commune", () => {
    expect(dateiSicher("Geschäftsführung Größe Übung")).toBe("Geschaeftsfuehrung-Groesse-Uebung");
    expect(dateiSicher("A/B;C")).toBe("A-B-C");
    expect(dateiTeil("Qualitätsmanagement")).toBe(dateiSicher("Qualitätsmanagement"));
  });
  it("lohnDateiname et dateiName", () => {
    expect(lohnDateiname("Verlauf_Hans Müller", "monat", "2026-08")).toBe("Josan_Verlauf_Hans-Mueller_2026-08.csv");
    expect(dateiName("Führerschein", "pdf")).toMatch(/^Josan_Fuehrerschein_\d{4}-\d{2}-\d{2}\.pdf$/);
  });
  it("le Verlauf", () => {
    expect(verlaufCsvDateiname("2026-09-06 Tür", 3, 3)).toBe("Verlauf_2026-09-06-Tuer.csv");
  });
});
