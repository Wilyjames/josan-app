// ============================================================
//  Audit 11.11.2026 (mod-lib) — deux lecteurs trop naïfs.
//   K7  vertrag.js : une virgule allemande (« 12,5 », « 86,5 », « 167,5 »)
//       passait par Number() : NaN, donc le défaut du contrat ou 0.
//   K8  unterweisungStand : un horodatage complet rendait « ohne_ablauf »
//       et « 2026-02-30 » était lu comme le 2 mars.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { urlaubsAnspruchStandard, vertragMitVolumen, azkMonat, vertragKommaSetzen, vertragKomma } from "../../lib/vertrag.js";
import { unterweisungStand } from "../../lib/unterweisung-stand.js";

describe("K7 · interrupteur vertrag_komma AUS (défaut) : la lecture d'hier, inchangée", () => {
  it("AUS par défaut", () => { expect(vertragKomma()).toBe(false); });
  it("« 12,5 », « 86,5 », « 167,5 » se lisent comme hier (défaut du contrat, 0)", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "12,5" })).toBe(urlaubsAnspruchStandard({ vertrag: "vollzeit_168" }));
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "12.5" })).toBe(12.5);
    expect(vertragMitVolumen({ vertrag: "teilzeit_80" }, { vertragStunden: { teilzeit_80: "86,5" } }).stunden).toBe(vertragMitVolumen({ vertrag: "teilzeit_80" }, {}).stunden);
    expect(azkMonat({ soll: 168, ist: "167,5" })).toEqual(azkMonat({ soll: 168, ist: 0 }));
    expect(azkMonat({ soll: 168, ist: " 167.5 ", vormonat: "1.5" })).toEqual(azkMonat({ soll: 168, ist: 167.5, vormonat: 1.5 }));
  });
});

describe("K7 · interrupteur vertrag_komma AN : la virgule allemande dans les volumes du contrat", () => {
  beforeEach(() => vertragKommaSetzen(true));
  afterEach(() => vertragKommaSetzen(false));
  it("urlaubTage « 12,5 » = 12.5", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "12,5" })).toBe(12.5);
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "12.5" })).toBe(12.5);
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: 30 })).toBe(30);
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "" })).toBe(urlaubsAnspruchStandard({ vertrag: "vollzeit_168" }));
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168", urlaubTage: "abc" })).toBe(urlaubsAnspruchStandard({ vertrag: "vollzeit_168" }));
  });
  it("vertragStunden « 86,5 » = 86.5", () => {
    const ma = { vertrag: "teilzeit_80" };
    expect(vertragMitVolumen(ma, { vertragStunden: { teilzeit_80: "86,5" } }).stunden).toBe(86.5);
    expect(vertragMitVolumen(ma, { vertragStunden: { teilzeit_80: 90 } }).stunden).toBe(90);
    expect(vertragMitVolumen(ma, {}).stunden).toBe(vertragMitVolumen(ma, { vertragStunden: { teilzeit_80: "x" } }).stunden);
  });
  it("azkMonat lit « 167,5 » comme 167.5", () => {
    expect(azkMonat({ soll: 168, ist: "167,5", vormonat: "1,5" })).toEqual(azkMonat({ soll: 168, ist: 167.5, vormonat: 1.5 }));
    expect(azkMonat({ soll: 168, ist: "167,5" })).not.toEqual(azkMonat({ soll: 168, ist: 0 }));
  });
});

describe("K8 · unterweisungStand lit un JOUR", () => {
  const heute = new Date(2026, 10, 11, 15, 0);
  it("un horodatage complet garde son jour", () => {
    expect(unterweisungStand("2026-11-21T08:00:00.000Z", heute)).toEqual(unterweisungStand("2026-11-21", heute));
    expect(unterweisungStand("2026-11-21", heute)).toEqual({ stand: "laeuft_ab", tage: 10 });
  });
  it("le 30 février n'est pas une échéance", () => {
    expect(unterweisungStand("2026-02-30", heute)).toEqual({ stand: "ohne_ablauf", tage: null });
    expect(unterweisungStand("quatsch", heute)).toEqual({ stand: "ohne_ablauf", tage: null });
    expect(unterweisungStand("", heute)).toEqual({ stand: "ohne_ablauf", tage: null });
  });
  it("les cas ordinaires ne bougent pas (changement d'heure compris)", () => {
    expect(unterweisungStand("2026-11-10", heute)).toEqual({ stand: "abgelaufen", tage: -1 });
    expect(unterweisungStand("2027-03-29", heute).stand).toBe("gueltig");
    expect(unterweisungStand("2027-03-29", heute).tage).toBe(138);
    expect(unterweisungStand("2026-11-11", heute)).toEqual({ stand: "laeuft_ab", tage: 0 });
  });
});
