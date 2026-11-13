// (repris de a/parcours-098-1111, vert depuis rev-statistik P098) au Kostenmodell (« Eigene Kosten erfassen »), le Betrag se lit par `parseFloat` :
// « 1.234,50 » s'enregistre 1,23 € (et entre ainsi dans la Rentabilität), « 12abc » s'enregistre 12,00 €,
// « abc » répond « Betrag ist Pflicht » (pas « keine Zahl ») ; au mode « Satz », « 5,5 » n'est pas lu
// (le champ brut part à `eigeneKostenFehler`, `+"5,5"` = NaN). À verdir par la correction dans
// src/modules/statistik/components/StatistikBereich.jsx l.88 (une ligne pour une) :
//   export const zahl = (s) => { const t = clean(String(s ?? "")); if (t === "") return null; const n = deZahl(t); return Number.isFinite(n) ? n : NaN; };
//   (deZahl : src/lib/eingabeUrteil.js l.38, la lecture allemande de la maison, celle de TarifFeld)
// + l.1515/1530 : `satz: zahl(form.satz)` à côté de `betrag: zahl(form.betrag)` ;
// + src/modules/statistik/logic.js l.2030 et l.2034 : vide → « … ist Pflicht », non fini → « … ist keine Zahl ».
//
// Parcours 098 (Administrator · Controlling › Kostenmodell), au navigateur : Betrag « 1.234,50 »,
// Speichern → liste « 💶 Tausender · 1,23 € » ; « 12abc » → « 12,00 € ».
import { describe, it, expect } from "vitest";
import * as bereich from "../../modules/statistik/components/StatistikBereich.jsx";
import { eigeneKostenFehler } from "../../modules/statistik/logic.js";

const basis = { kategorie: "frei", kategorieFrei: "Testkat", satzModus: "betrag", verteilungsregel: "pro_kopf_tag" };

describe("parcours 098 · Kostenmodell — un montant se lit à l'allemande, ou se refuse", () => {
  it("« 1.234,50 » vaut 1 234,50 €, jamais 1,23 €", () => {
    expect(typeof bereich.zahl).toBe("function");
    expect(bereich.zahl("1.234,50")).toBe(1234.5);
    expect(bereich.zahl("5,5")).toBe(5.5);
    expect(bereich.zahl("17.5")).toBe(17.5);
    expect(bereich.zahl("")).toBe(null);
  });
  it("« 12abc » n'est pas 12 : la porte le refuse", () => {
    expect(typeof bereich.zahl).toBe("function");
    const n = bereich.zahl("12abc");
    expect(Number.isFinite(n)).toBe(false);
    expect(eigeneKostenFehler({ ...basis, betrag: n })).toMatch(/keine Zahl/);
  });
  it("vide reste « Betrag ist Pflicht » ; un texte dit « keine Zahl »", () => {
    expect(eigeneKostenFehler({ ...basis, betrag: null })).toBe("Betrag ist Pflicht");
    expect(eigeneKostenFehler({ ...basis, betrag: NaN })).toMatch(/keine Zahl/);
    expect(eigeneKostenFehler({ ...basis, satzModus: "satz", satz: NaN })).toMatch(/keine Zahl/);
  });
});
