// ROUGE VOULU (audit transverse 11.11) : src/lib/assistent/lesehilfe.js, datumAus (~l.138).
// Seule la PREMIÈRE forme « n.n » de la phrase est jugée (exec sans boucle). S037-8 n'a
// réglé que « … Uhr ». « von 7.10 bis 16.00 am 6.10. » est lu comme le 7 octobre ;
// avec « 7.30 » (pas une date), la date est perdue. L'ordre « Plane » propose alors le
// mauvais jour au « ja ». À verdir : essayer chaque forme, écarter celles suivies de
// « bis »/précédées de « von ».
import { describe, it, expect } from "vitest";
import { datumAus } from "../../lib/assistent/lesehilfe.js";

describe("T-06 · lesehilfe.datumAus : une heure avant la date n'est pas la date", () => {
  it("von 7.10 bis 16.00 am 6.10. → 6.10", () => {
    expect(datumAus("Plane Testperson Eins von 7.10 bis 16.00 am 6.10. in Testort als SA.")).toMatchObject({ tag: 6, monat: 10 });
  });
  it("von 7.30 bis 16.00 am 6.10. → 6.10", () => {
    expect(datumAus("Plane Testperson Eins von 7.30 bis 16.00 am 6.10. in Testort als SA.")).toMatchObject({ tag: 6, monat: 10 });
  });
});
