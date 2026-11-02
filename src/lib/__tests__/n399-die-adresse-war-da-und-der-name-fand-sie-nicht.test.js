// ------------------------------------------------------------
//  DÉFAUT n°399 (K-0121 → K-0263, reproduit trois fois en production, la
//  dernière hors contention machine) — L'ADRESSE ÉTAIT LÀ, LE NOM NE LA
//  TROUVAIT PAS.
//
//  MESURÉ : P-R08-BAUSTELLE porte « Hauptstrasse 1, 69117 Heidelberg »,
//  confirmée persistante depuis Kraftstoff → Auswertung → Adressen (deux
//  sessions fraîches) ; l'Unterkunft, sur le même chantier, répond « Für diese
//  Baustelle ist keine Adresse hinterlegt ». Le nom lui arrive par un champ
//  libre (datalist), et baustellenAdresse cherchait la clef au caractère près.
//
//  CE QUE CE BANC N'INVENTE PAS : la doctrine du fichier tient — l'absence
//  d'adresse reste "", jamais le nom. Seule la RECONNAISSANCE du nom devient
//  tolérante (casse, blancs).
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { baustellenAdresse } from "../baustellen-adresse.js";

const BUCH = { "P-R08-BAUSTELLE": "Hauptstrasse 1, 69117 Heidelberg", "T12-C": "  ", "FINALTEST-BAU-002": "Bahnhofstr. 1, 67655 Kaiserslautern" };

describe("n°399 — le nom se reconnaît, l'adresse ne se devine pas", () => {
  it("① la clef exacte d'abord, comme avant", () => {
    expect(baustellenAdresse(BUCH, "P-R08-BAUSTELLE")).toBe("Hauptstrasse 1, 69117 Heidelberg");
  });

  it("② casse et blancs ne cachent plus une adresse enregistrée", () => {
    expect(baustellenAdresse(BUCH, "p-r08-baustelle"), "K-0263 : keine Adresse hinterlegt").toBe("Hauptstrasse 1, 69117 Heidelberg");
    expect(baustellenAdresse(BUCH, " P-R08-BAUSTELLE ")).toBe("Hauptstrasse 1, 69117 Heidelberg");
    expect(baustellenAdresse(BUCH, "finaltest-bau-002")).toBe("Bahnhofstr. 1, 67655 Kaiserslautern");
  });

  it("③ l'absence reste une information : jamais le nom, jamais une devinette", () => {
    expect(baustellenAdresse(BUCH, "T12-C"), "une adresse vide est une absence").toBe("");
    expect(baustellenAdresse(BUCH, "T12-D")).toBe("");
    expect(baustellenAdresse(BUCH, "")).toBe("");
    expect(baustellenAdresse(null, "P-R08-BAUSTELLE")).toBe("");
    expect(baustellenAdresse(BUCH, "   ")).toBe("");
  });
});
