//  S037-7 (LOW) — n'importe quel mot commencant comme un mois devenait ce mois.
//
//  `monatVon` cherchait une RACINE par `startsWith` : « augen » devenait aout,
//  « maine » devenait mai, « mardi » devenait mars. « 5 Augen », « 3 maine »,
//  « 2 mardi » rendaient donc une date que personne n'avait ecrite. Et le meme
//  defaut servait ailleurs : `ortAus` (faktenraum.js) ecarte un lieu dont le
//  nom est un mois, ce qui jetait « Marburg ».
//
//  Les mois se nomment maintenant en MOTS ENTIERS, dans les six langues et
//  avec leurs flexions reelles (le genitif polonais, le suffixe turc).
import { describe, it, expect } from "vitest";
import { monatVon, datumAus } from "../../../lib/assistent/lesehilfe.js";

describe("S037-7 — un mot qui commence comme un mois n'est pas un mois", () => {
  it("les trois pieges du rapport", () => {
    expect(monatVon("augen")).toBe(null);
    expect(monatVon("maine")).toBe(null);
    expect(monatVon("mardi")).toBe(null);
    expect(datumAus("5 Augen")).toBe(null);
    expect(datumAus("3 maine")).toBe(null);
    expect(datumAus("2 mardi")).toBe(null);
  });

  it("d'autres mots ordinaires non plus", () => {
    //  « Marburg » est une ville, « January » reste janvier.
    expect(monatVon("marburg")).toBe(null);
    expect(monatVon("junge")).toBe(null);
    expect(monatVon("september")).toBe(9);
  });

  it("les douze mois allemands, entiers et abreges", () => {
    const de = ["januar", "februar", "marz", "april", "mai", "juni",
      "juli", "august", "september", "oktober", "november", "dezember"];
    de.forEach((w, i) => expect(monatVon(w)).toBe(i + 1));
    expect(monatVon("jan")).toBe(1);
    expect(monatVon("dez")).toBe(12);
    expect(monatVon("okt")).toBe(10);
  });

  it("les cinq autres langues de la maison, octobre en exemple", () => {
    expect(monatVon("octobre")).toBe(10);        // fr
    expect(monatVon("october")).toBe(10);        // en
    expect(monatVon("ekim")).toBe(10);           // tr
    expect(monatVon("pazdziernika")).toBe(10);   // pl, genitif
    expect(monatVon("pazdziernik")).toBe(10);    // pl, nominatif
    expect(monatVon("octombrie")).toBe(10);      // ro
  });

  it("et les dates des six langues se lisent toujours", () => {
    expect(datumAus("am 2. Oktober")).toMatchObject({ tag: 2, monat: 10 });
    expect(datumAus("le 2 octobre")).toMatchObject({ tag: 2, monat: 10 });
    expect(datumAus("on 2 October")).toMatchObject({ tag: 2, monat: 10 });
    expect(datumAus("2 Ekim'de")).toMatchObject({ tag: 2, monat: 10 });
    expect(datumAus("2 pazdziernika")).toMatchObject({ tag: 2, monat: 10 });
    expect(datumAus("pe 2 octombrie")).toMatchObject({ tag: 2, monat: 10 });
    expect(datumAus("October 2, 2026")).toMatchObject({ tag: 2, monat: 10, jahr: 2026 });
  });
});
