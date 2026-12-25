// S1 25.12 : Mundart, der Kern des Satzes und die neuen Themen, nach den Sätzen von Z0 und A5. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { mundart } from "../mundart1225.js"; import { satzKern } from "../satzKern1225.js"; import { schriftlich, reinerSatz } from "../gesprochen.js";

const W = { personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"], baustellen: ["Bahnhof Muster", "Probeheim Strecke"], haeuser: ["Haus Muster"], kunden: ["Kunde Eins"] };
const id = (t, drole = "chefin") => (/^⇢(\S+)/.exec(schriftlich(t, W, drole)) || [])[1] || "";

describe("Mundart", () => {
  it("wird Schriftdeutsch, ein Name bleibt", () => {
    expect(mundart("wer isch heut net do", W)).toMatch(/ist.*nicht/); expect(mundart("Max Muster", W)).toBe("Max Muster"); expect(mundart("Wer arbeitet morgen?", W)).toBe("Wer arbeitet morgen?");
  });
});
describe("Der Kern des Satzes", () => {
  it("die Form nach der Frage und die Klammer fallen weg", () => {
    expect(satzKern("Wer hat nächste Woche Urlaub? Liste mit Zeitraum.", W)).toBe("Wer hat nächste Woche Urlaub?"); expect(satzKern("Wer arbeitet heute (24.12.2026)?", W)).toBe("Wer arbeitet heute?");
  });
  it("was die Frage einschränkt, bleibt ; ohne Drumherum bleibt der Satz Zeichen für Zeichen", () => {
    for (const t of ["Wer hat noch was, obwohl er nicht mehr da ist?", "Qui est absent ?", "Wer ist heute da?"]) expect(satzKern(t, W)).toBe(t);
  });
  it("was das Mikrofon trennt, kommt zusammen", () => { expect(reinerSatz("Ist der Bus sechs frei?", W)).toContain("Bus 6"); expect(reinerSatz("Wer arbeitet in Probe Heim?", W)).toContain("Probeheim"); });
});
describe("Das Thema nach dem Sinn", () => {
  it.each([
    ["Was muss ich freigeben?", "sm-f17"], ["Welche Freigaben warten auf mich?", "sm-f17"], ["Was wartet auf mein Ja?", "zw-f1"], ["Wo schläft Anna?", "unt-f3"], ["Welche Projekte laufen schlecht?", "pro-f14"], ["gab es Unfälle dieses Jahr", "qm-f10"],
    ["Bei wem fehlt noch die E-Mail-Adresse?", "pers-f30"], ["Welches Auto fährt ohne TÜV?", "fz-f3"], ["Was fehlt Beispiel Ben, um planbar zu sein?", "pers-f3"], ["Wer ist noch ohne Auto?", "fg-f2", "fuhrpark"], ["Wo finde ich den Mietvertrag vom Haus Muster?", "dok-f2"],
    ["Wo stecken die Jungs heute?", "plan-f25"], ["Ist jemand doppelt eingeteilt diese Woche?", "plan-f21"], ["Wie viel Geld steht noch draußen?", "wi-f30"], ["Welche Rechnungen müssen wir noch schreiben?", "wi-f11"], ["Hat Ben Urlaub gefragt?", "pers-f33"], ["Wer hat kein Führerschein", "fz-f4", "fuhrpark"],
    ["Wer war gestern mit Ben zusammen?", "plan-f16"], ["Haben wir morgen irgendwo Schwierigkeiten?", "plan-f28"], ["Was kostet Tanken diesen Monat?", "fuel-f20"],
  ])("%s → %s", (t, soll, drole) => expect(id(t, drole)).toBe(soll));
  it("der Mitarbeiter bekommt seine eigene Antwort", () => { for (const [t, soll] of [["wann geht die Arbeit morgen los", "ma-f1"], ["wer ist auf der Baustelle mein Chef", "ma-f20"], ["wen kann ich im Notfall anrufen", "ma-f22"], ["ab wann beginnt mein Urlaub", "ma-f26"]]) expect([t, id(t, null)]).toEqual([t, soll]); });
});
