// ============================================================
//  LOT 523 (08.10.2026, audit LAUF 3, classe C) : LA CARTE D'UN BELEG
//  PORTE SA SCHICHT.
//
//  MESURE (BEFUNDE-AUDIT-5.jsonl). Dans « Belege & Konten », la carte ne
//  portait que le chantier et l'heure de l'envoi. Deux Belege du meme homme
//  sur le meme chantier ne se distinguaient que par leur montant.
//
//  CE QUE CE BANC TIENT. ① Deux demandes du meme homme, meme chantier, meme
//  montant, jours differents : la carte dit deux journees differentes. ② Une
//  demande hors planning dit « ohne Schicht » et son motif de la liste fermee
//  (clauses 416 et 419). ③ Une demande liee sans instantane le dit. ④ L'ecran
//  lit cette regle, et ses phrases existent dans les cinq langues.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { belegSchichtAngabe } from "../belegSchicht.js";
import I18N from "../../../i18n.auto.js";

const SRC = readFileSync(fileURLToPath(new URL("../components/LeitstandBelege.jsx", import.meta.url)), "utf8");

const anfrage = (datum, tagLabel) => ({ id: "P-523-" + datum, maId: "P-523-ma", betragFreigegeben: 40,
  schichtId: "sid-" + datum, schichtInfo: { baustelle: "P-523-B01", tagLabel, datum, uhrzeit: "06:00" } });

describe("la Schicht du Beleg", () => {
  it("① meme homme, meme chantier, meme montant : deux journees se lisent", () => {
    const a = belegSchichtAngabe(anfrage("26.11.26", "Do"));
    const b = belegSchichtAngabe(anfrage("27.11.26", "Fr"));
    expect(a).toMatchObject({ art: "schicht", baustelle: "P-523-B01", datum: "26.11.26", tagLabel: "Do" });
    expect(b.datum).toBe("27.11.26");
    expect(a.datum).not.toBe(b.datum);
  });

  it("② hors planning : « ohne Schicht » et le motif de la liste fermee", () => {
    expect(belegSchichtAngabe({ besonderheit: true, motiv: "werkstatt", besonderheitGrund: "" }))
      .toMatchObject({ art: "ohne_schicht", motivWort: "Werkstatt" });
    expect(belegSchichtAngabe({ besonderheit: true, motiv: "sonstiges", besonderheitGrund: "P-523 Ersatzteil" }))
      .toMatchObject({ art: "ohne_schicht", motivWort: "Sonstiges", grund: "P-523 Ersatzteil" });
    // demande ancienne sans motif : lue par la regle de la maison
    expect(belegSchichtAngabe({ besonderheit: true, besonderheitGrund: "Material holen" }).motivWort).toBe("Materialabholung");
  });

  it("③ liee sans instantane, ou rien du tout : chacun son verdict", () => {
    expect(belegSchichtAngabe({ schichtId: "sid-x" })).toEqual({ art: "schicht_ohne_angaben", schichtId: "sid-x" });
    expect(belegSchichtAngabe({})).toMatchObject({ art: "ohne_schicht", motivWort: null });
  });

  it("④ l'ecran lit la regle et nomme la journee", () => {
    expect(SRC).toMatch(/import \{ belegSchichtAngabe \} from "\.\.\/belegSchicht\.js";/);
    expect(SRC).toMatch(/const schichtAngabe = belegSchichtAngabe\(a\);/);
    expect(SRC).toMatch(/data-beleg-schicht=\{schichtAngabe\.art\}/);
    expect(SRC).toMatch(/schichtAngabe\.datum/);
    expect(SRC).toMatch(/tt\("ohne Schicht"\)/);
    for (const lang of ["fr", "en", "tr", "pl", "ro"])
      for (const k of ["ohne Schicht", "Grund", "nicht angegeben", "Datum und Baustelle der Schicht sind in der Anfrage nicht gespeichert"])
        expect(I18N[lang][k], lang + " : " + k).toBeTruthy();
  });
});
