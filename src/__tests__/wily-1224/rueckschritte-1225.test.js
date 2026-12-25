// S1, 25.12.2026 — in der gebauten App gemessen : Fragen, die an den falschen Leser gingen, wie ein Auftrag klangen oder das Fahrzeug von eben bekamen. Alle Namen erfunden.
import { describe, it, expect } from "vitest";
import { nachfrageLesen } from "../../lib/assistent/wissen/fragen/relance1224.js";
import { freieFrage, istFreieFrage } from "../../lib/assistent/freieSaetze1225.js";
import { istAenderungsauftrag } from "../../lib/assistent/auftragOffen1224.js";
import { andereWoche } from "../../modules/planspielFassung/josan/frage.js";

const G = { stand: { id: "fz-f6", fahrzeug: "bus 6" }, kopf: "x", zeilen: [] }, W = { personen: ["Max Muster"], baustellen: ["Musterstadt Gbf"], kunden: ["Kunde Eins"] };
const id = (s, p) => (/^⇢(\S+)/.exec(freieFrage(s, W, p, true) || "") || [])[1] || null;
describe("das Fahrzeug von eben", () => {
  it("« der TÜV » ist nicht « er » ; ein genanntes Fahrzeug und eine Frage nach allen gehen vor", () => {
    for (const s of ["Bei welchen Fahrzeugen läuft der TÜV bis Ende Februar ab", "bus 5 wann kommt der endlich ausser werkstatt", "Wann läuft der TÜV ab"]) expect(nachfrageLesen(s, G), s).toBeNull();
  });
  it("« Wann muss er zum TÜV? » meint weiter den Bus", () => { expect(nachfrageLesen("Wann muss er zum TÜV", G).satz).toContain("Bus 6"); expect(nachfrageLesen("wann kommt der aus der werkstatt", G).satz).toContain("Bus 6"); });
});
import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js";
it("« Welche Rolle und welche Rechte hat … » ist eine Frage", () => { expect(zweiFragen("Welche Rolle und welche Rechte hat das Konto von Max Muster?")).toBeNull(); expect(zweiFragen("Wer arbeitet morgen und welche Autos sind frei?")).toHaveLength(2); });
describe("der richtige Leser", () => {
  it.each([["Welches Haus ist am teuersten?", "unterkunft", "unt-f10"], ["Wie viele LN sind ungeprüft im Speicher?", "master", "ln-f7"], ["Wer hat den LN noch nicht abgegeben?", "teamleiter", "ln-f1"], ["Welche PSA-Bestellung ist offen?", "verwaltung", "pers-f7"], ["Welche Abwesenheit ist unbezahlt?", "lohn", "pers-f20"],
    ["Reicht das Material für nächste Woche?", "material", "mat-f3"], ["Was muss ich heute entscheiden?", "chefin", "koo-f4"], ["Wie viele Einsätze haben wir heute?", "einsatzleiter", "plan-f13"], ["mahnung raus an kunde eins wann war das letzte mal", "lnb", "wi-f30"]])("%s", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("eine Frage ist kein Auftrag", () => { for (const s of ["stunden musterstadt sind wir da noch im soll", "nummer von der letzten rechnung die raus ist"]) { expect(istFreieFrage(s), s).toBe(true); expect(istAenderungsauftrag(s), s).toBe(false); } expect(istAenderungsauftrag("Setz die Soll-Stunden auf 1200")).toBe(true); });
  it("« nächste Woche krank » rechnet nicht diese Woche", () => { expect(andereWoche("enno Was wäre, wenn Enno nächste Woche krank ist?")).toBe(true); });
});
