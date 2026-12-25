// WILY · Wie im Büro und auf der Baustelle geredet wird (S1, 25.12.2026). Andere Sätze als die, nach denen gebaut wurde.
import { describe, it, expect } from "vitest";
import { freieFrage } from "../../lib/assistent/freieSaetze1225.js";
const W = { personen: ["Max Muster", "Eva Beispiel"], baustellen: ["Musterstadt Gbf", "Testdorf BÜ"], kunden: ["Kunde Eins"] };
const id = (s, p) => (/^⇢(\S+)/.exec(freieFrage(s, W, p, true) || "") || [])[1] || null;
describe("das Thema steht in mehreren Worten", () => {
  it.each([["Gibt es auf Musterstadt gerade Ärger?", "chefin", "plan-f47"], ["Wer war schon einmal in Musterstadt?", "einsatzleiter", "nb-f4"], ["Wie viele SAS brauchen wir am Freitag?", "einsatzleiter", "plan-f6"], ["Reicht die Pause bei Max Muster?", "einsatzleiter", "plan-f43"],
    ["Wer springt für Max Muster ein?", "chefin", "plan-f32"], ["Wann ist in Testdorf Feierabend?", "einsatzleiter", "nb-f2"], ["Hat jemand vier Nächte am Stück?", "einsatzleiter", "plan-f9"], ["Wo steckt der LN von Musterstadt?", "lnb", "ln-f4"], ["Wer hat am Freitag nichts abgegeben?", "lnb", "ln-f1"],
    ["Sind Fahrzeuge am Montag im Einsatz, welche?", "fuhrpark", "fz-f6"], ["Wann steht die nächste Inspektion an?", "fuhrpark", "fz-f10"], ["Kann Eva Beispiel den Transporter fahren?", "fuhrpark", "fz-f4"], ["Wer fährt am Dienstag als erster los?", "fahrgemeinschaft", "fg-f10"], ["Haben wir noch Betten für drei Mann?", "unterkunft", "unt-f2"],
    ["Bei welchen Quittungen stimmt die Summe nicht, Betrag falsch?", "kraftstoff", "fuel-f5"], ["Welcher Auftrag ist kritisch?", "projektmanager", "pro-f11"], ["Wie lange war Max Muster gestern da?", "teamleiter", "plan-f12"], ["Welche Benutzer sind ohne Akte?", "master", "sys-f20"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("dieselben Wörter für etwas anderes bleiben draußen", () => {
    for (const [s, p, nicht] of [["Ist die Nachricht bei allen angekommen?", "chefin", "plan-f22"], ["Wer ist als Vertretung von Max Muster eingetragen?", "chefin", "plan-f32"], ["Wer darf am Montag mitfahren?", "fahrgemeinschaft", "fz-f4"], ["Wer hat das Attest nicht abgegeben?", "lnb", "ln-f1"], ["Wann ist das Projekt in Testdorf fertig?", "chefin", "nb-f2"]]) expect(id(s, p), s).not.toBe(nicht);
  });
});
