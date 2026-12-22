import { describe, it, expect } from "vitest";
import { modell } from "../sakra.js";
import { opt, vertragPruefen, obj, bed, gesten, ohneQuelle, GELESEN, MO } from "./_welt.js";
const M = modell(opt());
describe("Sakra : de la désignation à la preuve acceptée", () => {
  it("l'objet change de forme en avançant", () => {
    vertragPruefen(M);
    expect(obj(M, `sakra:${MO}:0-2-0`)).toMatchObject({ art: "person", stufe: "heute", name: "Anna Muster", titel: "Anna Muster, Gleis Nord, 16.12.2026", zustand: "offen" }); expect(obj(M, `sakra:${MO}:3-5-0`)).toMatchObject({ stufe: "bereit", zustand: "ok" });
    expect(obj(M, `ln:${MO}:0-0`).stufe).toBe("pruefung"); expect(obj(M, `ln:${MO}:0-1`).stufe).toBe("nachweis");
    expect(M.antwort).toBe("2 kommende Schichten ohne Sakra, 1 Nachweis offen, 2 Tage aus früheren Wochen.");
  });
  it("une Schicht sans Sakra : la geste est d'en désigner un", () => {
    const o = obj(M, `ohne-sakra:${MO}:2-3`); expect(o).toMatchObject({ art: "schicht", stufe: "ohne_sakra", zustand: "blockiert" }); expect(bed(o, "sakra").zustand).toBe("offen"); expect(gesten(o)).toEqual(["sakra_einteilen", "ersatz"]);
    const weeks = structuredClone(GELESEN.weeks); weeks[1].blocks[3].pers[0].perDay[5].funktion = "100 SI";
    expect(obj(modell(opt({ gelesen: { ...GELESEN, weeks } })), `ohne-sakra:${MO}:3-5`)).toMatchObject({ zustand: "offen", grund: "Kein Sakra eingeteilt: das ganze Team muss den Nachweis bringen.", verantwortlich: "Einsatzleitung" });
  });
  it("ce qui manque au Sakra du jour est dit : son équipe n'a pas toute confirmé", () => {
    const o = obj(M, `sakra:${MO}:0-2-0`); expect(bed(o, "bestaetigt").name).toBe("Hat die Schicht bestätigt"); expect(bed(o, "team").name).toMatch(/Bestätigt: 1 von 2.*Einweisung: geplant/); expect(gesten(o)).toEqual(["bestaetigung", "einweisung", "sakra_kanal"]);
  });
  it("la seconde fonction compte ; lectures tombées", () => {
    const weeks = structuredClone(GELESEN.weeks); weeks[1].blocks[2].pers[0].perDay[3].zweitfunktion = "150 SA"; expect(modell(opt({ gelesen: { ...GELESEN, weeks } })).objekte.some((o) => o.id === `sakra:${MO}:2-3-0`)).toBe(true);
    ohneQuelle(modell, ["bestaetigungen", "lnStaende", "sperren"]);
  });
});
