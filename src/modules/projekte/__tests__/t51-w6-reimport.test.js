// T51 · W6 — le ré-import de la Mengenermittlung garde les saisies W6 (AN) ; AUS = règle d'aujourd'hui. Données inventées.
import { describe, it, expect } from "vitest";
import { loseZusammenfuehren } from "../lvImport.js";
import { vertragZusammenfuehren, lvZellePatch } from "../trackerEinstellungen.js";

const alt = [{ id: "los_010", projektNr: "010", kurz: "Los A", budgetNetto: 120000, ntManuellNetto: 500, farbe: "petrol", bestellNr: "B-77 (erfunden)",
  positionen: [{ nr: "01.01.0010", preis: 50, mengeLV: 1000, mengeNT: 0, mengeNTManuell: 30 }], abrufe: [], rechnungsSchluessel: ["K-1"] }];
const neu = [{ id: "los_010", projektNr: "010", titel: "Los 010 neu", bestellNr: "", positionen: [{ nr: "01.01.0010", preis: 55, mengeLV: 1100, mengeNT: 20 }], abrufe: [], rechnungsSchluessel: [] }];

describe("ré-import", () => {
  it("AN : budget, NT manuel €, couleur, libellé court, Bestell-Nr. et Menge NT manuelle gardés ; prix et Mengen du fichier", () => {
    const [l] = loseZusammenfuehren(alt, neu, { an: true });
    expect(l).toMatchObject({ kurz: "Los A", budgetNetto: 120000, ntManuellNetto: 500, farbe: "petrol", bestellNr: "B-77 (erfunden)", titel: "Los 010 neu", rechnungsSchluessel: ["K-1"] });
    expect(l.positionen[0]).toEqual({ nr: "01.01.0010", preis: 55, mengeLV: 1100, mengeNT: 20, mengeNTManuell: 30 });
  });
  it("AN : une Bestell-Nr. NON vide du fichier remplace la saisie", () => {
    expect(loseZusammenfuehren(alt, [{ ...neu[0], bestellNr: "B-88" }], { an: true })[0].bestellNr).toBe("B-88");
  });
  it("AUS : exactement la règle d'aujourd'hui (positions du fichier, Bestell-Nr. du fichier)", () => {
    const [l] = loseZusammenfuehren(alt, neu);
    expect(l.positionen).toEqual(neu[0].positionen);
    expect(l.bestellNr).toBe("");
  });
  it("en-tête du contrat : AN, une valeur vide du fichier n'écrase pas la saisie ; AUS, le fichier écrase", () => {
    const a = { auftraggeber: "<Firma>", vergabeNr: "V-1", massnahme: "M (erfunden)" }, f = { auftraggeber: "", vergabeNr: "V-2", massnahme: "" };
    expect(vertragZusammenfuehren(a, f, true)).toEqual({ auftraggeber: "<Firma>", vergabeNr: "V-2", massnahme: "M (erfunden)" });
    expect(vertragZusammenfuehren(a, f, false)).toEqual(f);
  });
  it("une cellule du LV : Preis, Menge LV, Menge NT manuelle ; vide = retirée (NT) ; négatif refusé", () => {
    const p = { lose: alt };
    expect(lvZellePatch("los_010", "01.01.0010", "mengeNTManuell", 40)(p).lose[0].positionen[0].mengeNTManuell).toBe(40);
    expect("mengeNTManuell" in lvZellePatch("los_010", "01.01.0010.", "mengeNTManuell", null)(p).lose[0].positionen[0]).toBe(false);
    expect(lvZellePatch("los_010", "01.01.0010", "preis", 60)(p).lose[0].positionen[0].preis).toBe(60);
    expect(() => lvZellePatch("los_010", "01.01.0010", "mengeLV", -1)).toThrow(/≥ 0/);
    expect(() => lvZellePatch("los_010", "01.01.0010", "status", 1)).toThrow(/Unbekanntes/);
  });
});
