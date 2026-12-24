// MA-1 (24.12.2026) · ce que le Mitarbeiter demande sur ses propres demandes. Noms inventés, aujourd'hui mercredi 16.12.2026.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { W, id, text, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const ich = { drole: null, person: { name: "Max Muster", maId: "m1" } };
const frag = (t, w = welt()) => fragenStellen(schriftlich(t, W, null), ich, { ...w, maWochen: w.data.weeks }, { roh: t });
const F = [
  ["Wurde meine Krankmeldung angenommen?", "ma-f26", "Krankmeldung ab 14.12.2026 bis 15.12.2026: angekommen, wartet auf Antwort."], ["Ist mein Antrag genehmigt?", "ma-f26", "1 Antrag wartet noch auf Antwort."], ["Ist meine Anfrage angekommen?", "ma-f26", "Urlaub ab 28.12.2026 bis 30.12.2026: genehmigt"],
  ["Ist mein Tankgeld genehmigt?", "ma-f27", "Tankanfrage"], ["Wo ist mein Tankbeleg?", "ma-f27", "Tankanfrage"], ["Ist mein Tankbeleg angekommen?", "ma-f27", "Tankanfrage"],
  ["Wann ist meine nächste Schulung?", "ma-f28", "Deine nächste Schulung: 11.01.2027 bis 12.01.2027: Unterweisung Gleis, Büro."], ["Wann ist die Unterweisung?", "ma-f28", "Gleis"],
  ["Bis wann geht mein Vertrag?", "ma-f90", "Vertrag"], ["Was steht in meinem Vertrag?", "ma-f90", "Vertrag"], ["Habe ich meine Schutzkleidung bekommen?", "ma-f23", ""], ["Welche Schuhgröße habe ich eingetragen?", "ma-f23", ""],
  ["Wann hab ich Feierabend?", "ma-f1", ""], ["Wann hab ich morgen Feierabend?", "ma-f1", "Morgen"], ["Wo steigt mich der Fahrer ein?", "ma-f2", ""], ["Wo holt mich der Fahrer morgen ab?", "ma-f2", ""],
];
describe("Mitarbeiter: meine Anträge, mein Tankgeld, meine Schulungen", () => {
  it.each(F)("%s", (q, erwartet, stueck) => { const e = frag(q); expect(id(e)).toBe(erwartet); expect(text(e)).toContain(stueck); });
  it("vide : dit ce qui n'est pas là ; pas lu : le dit", () => {
    expect(text(frag("Wurde meine Krankmeldung angenommen?", mit("maAntraege", [])))).toContain("Von dir ist keine Krankmeldung da."); expect(text(frag("Ist mein Tankgeld genehmigt?", mit("maBelege", [])))).toContain("Du hast keine Tankanfrage gestellt.");
    expect(text(frag("Wann ist meine nächste Schulung?", mit("maSchulungen", [])))).toContain("keine kommende Schulung eingetragen"); expect(frag("Ist mein Antrag genehmigt?", mit("maAntraege", null)).antwort.gemessen).toBe(false);
  });
  it.each([["Welche Belege fehlen von mir?", "ma-f12"], ["Was ist mit meinem Vorschuss?", "ma-f16"], ["Ist mein Urlaub genehmigt?", "ma-f6"], ["Wo ist mein Leistungsnachweis?", "ma-f25"], ["Ist meine Lohnabrechnung da?", "ma-f13"], ["Wann arbeite ich morgen?", "ma-f1"]])("%s : comme hier", (q, wie) => expect(id(frag(q))).toBe(wie));
});
