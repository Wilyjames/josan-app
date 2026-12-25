// MA-3, 25.12.2026 : was Z0 als « daneben » fand (161 Antworten, 44 davon hier). Mitarbeiter : maMeint ; Teamleiter : teamleiterSatz. Erfundene Namen.
import { describe, it, expect } from "vitest"; import { maMeint } from "../../modules/assistent/voll1224/maMeint1225.js"; import { mundart } from "../../modules/assistent/voll1224/maMundart1225.js"; import { teamleiterSatz } from "../../modules/assistent/voll1224/teamleiter1225.js"; import { notfallStufe } from "../../modules/assistent/notfall1225.js";
const namen = ["Enno Wattfeld", "Bruno Muster", "Beispiel Ben"], sagt = (s) => { const r = maMeint(mundart(s, { namen })); return r ? r.satz || r.kopf : null; };
describe("der Mitarbeiter meint die Meldung, nicht nur eine Nachricht", () => {
  it.each([
    ["wie viel stund ich gemacht letzte woche", "Wie viele Stunden hatte ich letzte Woche?"], ["wann war ich zuletzt krank gemeldet", "Wie oft war ich krank?"], ["wann hab ich den helm gekriegt", "Welche Schutzausrüstung habe ich?"], ["was steht heute an", "Was ist für mich offen?"],
    ["wer will mit mir dauschn am mittwoch", "Ich möchte meine Schicht am Mittwoch tauschen"], ["lass mich in ruhe ich schlafe", "Benachrichtigungen aus"], ["den tausch von bruno nehm ich an", "Ich nehme den Tausch an"], ["was ist mit meinem antrag", "Wie steht es um meine Anträge?"],
    ["hob i des tankgeld scho kriagt", "Ist meine Tankanfrage genehmigt?"], ["wann hab ich das nächste mal urlaub", "Wann ist mein nächster Urlaub?"], ["gib dem büro bescheid wir sind umgezogen aufs andere gleis", "Schreib der Disposition: Wir sind umgezogen aufs andere gleis"],
    ["schlüssel passt nicht zu mein zimmer", "In der Unterkunft gibt es ein Problem: Schlüssel passt nicht zu mein zimmer"], ["doch ich komme montag war ein fehler", "Ich komme am Montag doch"], ["mir gehts gar nicht gut heut wird nix", "Ich bin heute krank"],
    ["heute acht bis sechzehn uhr dreißig", "Melde meine Ist-Zeiten für heute: 08:00 bis 16:30"], ["stehe am tor", "Ich bin vor Ort"], ["der enno is no ned do", "Enno ist nicht da"], ["brauch ich morgen warnhose", "Was muss ich morgen anziehen?"], ["bin ich immer noch in musterstadt am donnerstag", "Wo arbeite ich am Donnerstag?"],
  ])("%s", (s, w) => expect(sagt(s)).toBe(w));
  it("wo etwas fehlt, fragt Wily, und nennt keinen Tag, den niemand gesagt hat", () => {
    expect(maMeint("im stundenzettel steht 6 ich hab aber 8 gemacht").chips.map((x) => x.frage)).toEqual(["Trag heute 8 Stunden ein", "Trag gestern 8 Stunden ein"]);
    for (const s of ["im februar kann ich keine nächte", "auto", "wir sind zu dritt auf der baustelle", "mach urlaub von bruno gut, er wartet", "adresse baustelle testdorf"]) expect(maMeint(s).chips.length, s).toBeGreaterThan(0);
  });
  it("anderes bleibt, wie es war", () => { for (const s of ["ich komme später", "ich komme montag nicht", "wo ist der treffpunkt", "wann kommt mein geld", "ich brauche neue handschuhe", "das material ist nicht da", "mir geht das geld aus", "wie viele stunden habe ich", "morgen acht bis sechzehn uhr", "ich bin krank"]) expect(sagt(s), s).toBe(null); });
});
describe("der Teamleiter", () => {
  const J = new Date("2026-12-16T10:00:00Z"), t = (s) => teamleiterSatz(mundart(s, { namen }), J, namen);
  it.each([["wer ist heute bei mir in Team", "Wer ist heute in meinem Team?"], ["Pause bei Nachtschicht wie lange muss", "Wie lang ist die Pause?"], ["sipla für Hanau", "Hat Hanau eine Betra?"], ["lampe 7 defekt", "Lampe 7 ist kaputt"], ["neue änderungen für meine baustelle", "Was hat sich auf meiner Baustelle geändert?"], ["da enno is grank gschriem bis freidog", "Enno Wattfeld ist krank bis Freitag"], ["schick uns absperrband nach übungstal", "Weise der Materialwirtschaft eine Aufgabe zu: Bitte schickt absperrband nach Übungstal, bis 16.12.2026"]])("%s", (s, w) => expect(t(s)).toBe(w));
  it("ein Einsatz stirbt nicht wie ein Mensch", () => { expect(notfallStufe("modellingen dienstag ist gestorben")).toBe(0); expect(notfallStufe("ein kollege ist gestorben")).toBe(2); });
});
