import { describe, it, expect } from "vitest";
import { musterVon, lernKern, merkbar, gelerntSatz, paarVon, zielPasst, lesbar, ausLesbar, beispielSatz, istGesundheit } from "../wilyLernt1224.js";
const W = { personen: ["Max Muster", "Anna Musterfrau"], baustellen: ["Musterstadt Gbf"], kunden: ["Beispiel GmbH"] };
const m = (s) => musterVon(s, W).muster;
describe("Wily lernt : der Satz ohne Namen", () => {
  it.each([
    ["Wat is mit Max Muster morgen?", "Wat is mit ⟦P1⟧ ⟦Z1⟧"], ["Tausch Max Muster mit Anna Musterfrau am Freitag", "Tausch ⟦P1⟧ mit ⟦P2⟧ ⟦Z1⟧"], ["Tausch Anna Musterfrau mit Max Muster am Freitag", "Tausch ⟦P1⟧ mit ⟦P2⟧ ⟦Z1⟧"],
    ["Schieb Bus 6 nach Musterstadt Gbf nächste Woche", "Schieb Bus ⟦N1⟧ nach ⟦B1⟧ ⟦Z1⟧"], ["Ruf Herrn Unbekannt an", "Ruf ⟦P1⟧ an"], ["Gib Max 120 € am 25.12.2026", "Gib ⟦P1⟧ ⟦G1⟧ ⟦Z1⟧"], ["Was war im November 2026 los", "Was war ⟦Z1⟧ los"],
  ])("%s", (s, soll) => { expect(m(s)).toBe(soll); });
  it("nichts von der Gesundheit, keine Adresse, kein einzelnes Wort", () => {
    for (const s of ["Hat Max Muster die Krankmeldung abgegeben", "Wer war beim Arzt", "Max hat Fieber", "Wer braucht die G25", "Schreib an x@beispiel.de bitte", "Hallo", "Max Muster morgen"]) expect(merkbar(s, m(s)), s).toBe(false);
    for (const s of ["Wat is mit Max Muster morgen", "Zeig den Augenblick", "Baustelle dichtmachen", "Wer hat gebaut"]) expect(merkbar(s, m(s)), s).toBe(true); expect(istGesundheit("Bauleiter anrufen")).toBe(false);
  });
  it("einmal gelernt, gilt für jede Person und jeden Tag", () => {
    const g = new Map([[lernKern("Wat is mit ⟦P1⟧ ⟦Z1⟧"), "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?"], [lernKern("mach die bude dicht"), "Schließ die Baustelle ⟦B1⟧ ab"]]);
    expect(gelerntSatz("wat is mit Anna Musterfrau am Montag?", g, W)).toBe("Wo arbeitet Anna Musterfrau am Montag?"); expect(gelerntSatz("Wat is mit Max heute", g, W)).toBe("Wo arbeitet Max heute?");
    expect(gelerntSatz("Mach die Bude dicht", g, W)).toBeNull(); expect(gelerntSatz("Wer arbeitet morgen?", g, W)).toBeNull(); expect(gelerntSatz("x", new Map(), W)).toBeNull(); expect(gelerntSatz("x y", null, W)).toBeNull();
  });
  it("anders gesagt und verstanden : das Paar", () => {
    expect(paarVon("Wat is mit Max Muster morgen?", "Wo arbeitet Max Muster morgen?", W)).toEqual({ muster: "Wat is mit ⟦P1⟧ ⟦Z1⟧", ziel: "Wo arbeitet ⟦P1⟧ ⟦Z1⟧?" });
    expect(paarVon("Zeig die Tankquittungen", "Welche Tankbelege fehlen?", W)).toEqual({ muster: "Zeig die Tankquittungen", ziel: "Welche Tankbelege fehlen?" });
    expect(paarVon("Bude dicht machen", "Wer arbeitet am Montag?", W)).toBeNull(); expect(paarVon("Wat is mit Max Muster", "Wo arbeitet Anna Musterfrau?", W)).toBeNull(); expect(paarVon("Hat Max Fieber", "Wo arbeitet Max?", W)).toBeNull(); expect(paarVon("Wat is mit Max?", "wat is mit Max", W)).toBeNull();
  });
  it("lesbar und zurück ; das Ziel nennt nur, was der Satz trägt", () => {
    expect(lesbar("Wat is mit ⟦P1⟧ ⟦Z1⟧")).toBe("Wat is mit [Person] [Zeit]"); expect(ausLesbar("Wo arbeitet [Person] [Zeit]?")).toBe("Wo arbeitet ⟦P1⟧ ⟦Z1⟧?"); expect(lesbar("Tausch ⟦P1⟧ mit ⟦P2⟧")).toBe("Tausch [Person 1] mit [Person 2]"); expect(ausLesbar("Tausch [Person 1] mit [Person 2]")).toBe("Tausch ⟦P1⟧ mit ⟦P2⟧");
    expect(zielPasst("a ⟦P1⟧", "Wo arbeitet ⟦P1⟧?")).toBe(true); expect(zielPasst("a b", "Wo arbeitet ⟦P1⟧?")).toBe(false); expect(beispielSatz("Wo arbeitet ⟦P1⟧ ⟦Z1⟧?")).toBe("Wo arbeitet Max Muster morgen?");
  });
});
