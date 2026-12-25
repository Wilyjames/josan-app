// WILY · Wie im Büro und auf der Baustelle geredet wird (S1, 25.12.2026). Andere Sätze als die, nach denen gebaut wurde.
import { describe, it, expect } from "vitest";
import { freieFrage, geglaettet } from "../../lib/assistent/freieSaetze1225.js";
import { schriftlich } from "../../lib/assistent/gesprochen.js"; import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js";
const W = { personen: ["Max Muster", "Eva Beispiel"], baustellen: ["Musterstadt Gbf", "Testdorf BÜ"], kunden: ["Kunde Eins"] };
const id = (s, p) => (/^⇢(\S+)/.exec(freieFrage(s, W, p, true) || "") || [])[1] || null;
describe("das Thema steht in mehreren Worten", () => {
  it.each([["Gibt es auf Musterstadt gerade Ärger?", "chefin", "plan-f47"], ["Wer war schon einmal in Musterstadt?", "einsatzleiter", "nb-f4"], ["Wie viele SAS brauchen wir am Freitag?", "einsatzleiter", "plan-f6"], ["Reicht die Pause bei Max Muster?", "einsatzleiter", "plan-f43"],
    ["Wer springt für Max Muster ein?", "chefin", "plan-f32"], ["Wann ist in Testdorf Feierabend?", "einsatzleiter", "nb-f2"], ["Hat jemand vier Nächte am Stück?", "einsatzleiter", "plan-f9"], ["Wo steckt der LN von Musterstadt?", "lnb", "ln-f4"], ["Wer hat am Freitag nichts abgegeben?", "lnb", "ln-f1"],
    ["Sind Fahrzeuge am Montag im Einsatz, welche?", "fuhrpark", "fz-f6"], ["Wann steht die nächste Inspektion an?", "fuhrpark", "fz-f10"], ["Kann Eva Beispiel den Transporter fahren?", "fuhrpark", "fz-f4"], ["Wann muss am Dienstag der erste losfahren?", "fahrgemeinschaft", "fg-f10"], ["Haben wir noch Betten für drei Mann?", "unterkunft", "unt-f2"],
    ["Bei welchen Quittungen stimmt die Summe nicht, Betrag falsch?", "kraftstoff", "fuel-f5"], ["Welcher Auftrag ist kritisch?", "projektmanager", "pro-f11"], ["Wie lange war Max Muster gestern da?", "teamleiter", "plan-f12"], ["Welche Benutzer sind ohne Akte?", "master", "sys-f20"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("dieselben Wörter für etwas anderes bleiben draußen", () => {
    for (const [s, p, nicht] of [["Ist die Nachricht bei allen angekommen?", "chefin", "plan-f22"], ["Wer ist als Vertretung von Max Muster eingetragen?", "chefin", "plan-f32"], ["Wer darf am Montag mitfahren?", "fahrgemeinschaft", "fz-f4"], ["Wer hat das Attest nicht abgegeben?", "lnb", "ln-f1"], ["Wann ist das Projekt in Testdorf fertig?", "chefin", "nb-f2"]]) expect(id(s, p), s).not.toBe(nicht);
  });
});
describe("zweite Reihe (S1, 25.12.)", () => {
  it.each([["Wie steht der Betrieb heute?", "chefin", "plan-f28"], ["Hat jeder den Wochenplan bekommen?", "einsatzleiter", "plan-f24"], ["Bei welcher Baustelle zahlen wir drauf?", "chefin", "wi-f32"], ["Welche Miete zahlen wir für die Häuser?", "chefin", "unt-f10"], ["Welcher Sakra ist am Freitag verfügbar?", "einsatzleiter", "plan-f23"],
    ["Wer ist gestern tatsächlich gekommen?", "einsatzleiter", "plan-f22"], ["Hat einer am Dienstag keine Mitfahrt?", "fahrgemeinschaft", "fg-f2"], ["Welche Zeiten muss ich noch bestätigen?", "teamleiter", "lohn-f4"], ["Was ist gestern eingegangen?", "lnb", "ln-f7"], ["Wie weit sind wir im November?", "lnb", "ln-f11"],
    ["Wer hat im Dezember Nachtzuschlag?", "lohn", "lohn-f21"], ["Welche Steuerklasse hat Max Muster?", "lohn", "lohn-f32"], ["Ist in der Pension etwas kaputt?", "unterkunft", "unt-f18"], ["Worüber hat sich der Kunde beschwert?", "qm", "qm-f8"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("ein Projekt aus zwei Wörtern ist nicht die Baustelle mit dem ähnlichen Namen", () => {
    const w = { ...W, baustellen: ["Übungstal Tunnel", "Testdorf BÜ"], projekte: ["Projekt Übung Zwei", "Testdorf BÜ"] };
    expect(geglaettet("Wer ist der Kunde bei Übung Zwei?", w)).toBe("Wer ist der Kunde bei Projekt Übung Zwei?"); expect(geglaettet("Wer leitet Projekt Übung Zwei?", w)).toBe("Wer leitet Projekt Übung Zwei?"); expect(geglaettet("Wer arbeitet auf Testdorf BÜ?", w)).not.toContain("Projekt");
    expect(schriftlich("Wer ist bei Übung Zwei?", { ...w, projekte: [] }, "chefin")).not.toContain("Übungstal");
  });
  it("« und ist Dienstag frei » gehört zur selben Person", () => { expect(zweiFragen("Wer hat die Funktion SAS und ist Dienstag frei?")).toBeNull(); expect(zweiFragen("Wer hat heute Dienst und ist das Auto frei?")).not.toBeNull(); });
});
