// MA-1 (24.12.2026) · ce que le Mitarbeiter demande sur ses propres demandes. Noms inventés, aujourd'hui mercredi 16.12.2026.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { W, id, text, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js"; import { psaFuer } from "../../../../psa.js";

const ich = { drole: null, person: { name: "Max Muster", maId: "m1" } };
const frag = (t, w = welt()) => fragenStellen(schriftlich(t, W, null), ich, { ...w, maWochen: w.data.weeks }, { roh: t });
const F = [
  ["Wurde meine Krankmeldung angenommen?", "ma-f26", "Krankmeldung ab 14.12.2026 bis 15.12.2026: angekommen, wartet auf Antwort."], ["Ist mein Antrag genehmigt?", "ma-f26", "1 Antrag wartet noch auf Antwort."], ["Ist meine Anfrage angekommen?", "ma-f26", "Urlaub ab 28.12.2026 bis 30.12.2026: genehmigt"],
  ["Ist mein Tankgeld genehmigt?", "ma-f27", "Tankanfrage"], ["Wo ist mein Tankbeleg?", "ma-f27", "fehlt noch"], ["Ist mein Tankbeleg angekommen?", "ma-f27", "fehlt noch"],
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
describe("MA-3, 24.12. : welche PSA, und ist der Beleg da", () => {
  it.each([["Welche PSA brauche ich?", ""], ["Welche Schutzkleidung brauche ich morgen?", "Morgen"], ["Was muss ich morgen mitnehmen?", "Morgen"], ["Was brauche ich für die Schicht?", ""], ["Was muss ich alles anziehen?", ""], ["Welche PSA muss ich morgen tragen?", "Morgen"]])("%s : die Liste der Schichtkarte", (q, tag) => {
    const e = frag(q); expect(id(e)).toBe("ma-f29"); expect(text(e)).toMatch(new RegExp(`^${tag}.*brauchst du \\d+ Sachen \\(`)); for (const p of psaFuer(null, "150 SA")) expect(text(e)).toContain(p);
  });
  it("die eigene Liste der Firma gilt auch hier ; ein freier Tag und nicht gelesene Stammdaten werden gesagt", () => {
    expect(frag("Welche PSA brauche ich?", mit("maPsaSoll", null)).antwort.gemessen).toBe(false); expect(text(frag("Welche PSA brauche ich?", mit("maPsaSoll", { psa: { "150 SA": { k: ["Nur Helm"] } } })))).toMatch(/brauchst du 1 Sache \(/); expect(text(frag("Welche PSA brauche ich am Samstag?"))).toContain("keine Schicht");
    expect(id(frag("Welche PSA habe ich bekommen?"))).toBe("ma-f23");
  });
  it.each([
    [[{ id: "a", datum: "2026-12-15", ort: "Bahnhof Muster", status: "beleg_erhalten", beleg: "eingereicht" }], "Ja, dein letzter Tankbeleg (15.12.2026, Bahnhof Muster) ist angekommen. Das Büro prüft ihn noch."],
    [[{ id: "a", datum: "2026-12-15", ort: "Bahnhof Muster", status: "ausgezahlt", fehlt: true }, { id: "b", datum: "2026-12-01", ort: "Gleis Beispiel", status: "abgeschlossen" }], "Nein, dein letzter Tankbeleg (15.12.2026, Bahnhof Muster) fehlt noch."],
    [[{ id: "a", datum: "2026-12-15", ort: "Bahnhof Muster", status: "beleg_erhalten", beleg: "unterwegs" }], "Dein Tankbeleg ist noch auf deinem Handy."],
    [[{ id: "a", datum: "2026-12-01", ort: "", status: "abgeschlossen" }], "Ja, deine letzte Tankung (01.12.2026) ist abgeschlossen."], [[{ id: "a", gestellt: "2026-12-15", status: "eingereicht" }], "Von dir ist noch kein Tankbeleg da."], [[], "Du hast keine Tankanfrage gestellt."],
  ])("Ist mein Tankbeleg angekommen? %#", (l, kopf) => { expect(text(frag("Ist mein Tankbeleg angekommen?", mit("maBelege", l)))).toContain(kopf); expect(text(frag("Ist mein Tankgeld genehmigt?", mit("maBelege", l)))).not.toContain("Tankbeleg"); });
});
