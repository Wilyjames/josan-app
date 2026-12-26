// « Wily damit beauftragen » im Büro, dreißig neue Sätze (scripts/wily-chat-1225/dreissig-buero2.json, gehört in der gebauten App) : aus der Nachricht der Satz, den Wily versteht. Erfundene Welt.
import { describe, it, expect } from "vitest";
import { satzAusNachricht } from "../../modules/wilyChat1225/satz.js"; import { geschrieben, ohnePunkt } from "../../modules/wilyChat1225/buero1226.js";
const W = { personen: ["Enno Sandmark", "Alba Testmann", "Joris Fernbach", "Gesa Platzhalter", "Arvid Brachfeld", "Oda Skizze"], baustellen: ["Testdorf BÜ", "Musterstadt Gbf"] }, JETZT = new Date("2026-12-26T09:00:00Z");
const f = (text, mehr = {}) => satzAusNachricht({ text, von: "Kim Büroname", am: "2026-12-26T08:00:00Z", jetzt: JETZT, woerter: W, ...mehr });
describe("diktiert und geschrieben", () => {
  it.each([
    ["Kannst du mir sagen, wer am 28.12. noch frei ist?", "wer am 28.12. noch frei ist?"], ["Ich hab mit Alba Testmann gesprochen, sie fällt am 29.12. aus. Sucht bitte jemand Ersatz?", "Such einen Ersatz für Alba Testmann am 29.12."],
    ["Beim XX-UE 102 ist die Windschutzscheibe gerissen, kann das wer eintragen?", "Beim XX-UE 102 ist die Windschutzscheibe gerissen"], ["Der XX-UE 102 hat eine Beule, trägt das bitte jemand ein?", "Der XX-UE 102 hat eine Beule"],
    ["äh kannst du bitte der enno sandmark schreiben dass er am montag den schlüssel mitbringen soll", "Schreib Enno Sandmark: Bitte am Montag den schlüssel mitbringen"], ["ja hallo ich wollte nur mal fragen ob die baustelle testdorf bü am montag voll besetzt ist", "Ist die baustelle Testdorf BÜ am Montag voll besetzt?"],
    ["wir brauchen in testdorf bü noch zehn warnwesten bis zum dreißigsten zwölften", "Lege den Bedarf für Testdorf BÜ an: 10 Warnwesten bis 30.12."], ["also wie sieht es denn aus mit dem bus fünf ist der wieder da", "Ist der Bus 5 wieder da?"],
    ["Schickt bitte jemand eine Erinnerung an Gesa Platzhalter wegen der Bestätigung", "Erinnere Gesa Platzhalter an die Bestätigung"], ["Sind für Dienstag alle Autos da?", "Welche Fahrzeuge sind am Dienstag frei?"],
    ["Joris Fernbach ist ab 04.01.2027 im Haus Übungsblick, bitte buchen", "Bring Joris Fernbach ab 04.01.2027 im Haus Übungsblick unter"], ["Joris Fernbach ist vom 04.01.2027 bis 08.01.2027 im Haus Übungsblick, bitte buchen", "Bring Joris Fernbach vom 04.01.2027 bis 08.01.2027 im Haus Übungsblick unter"],
    ["Der Aushang zur Inventur muss noch ans Schwarze Brett: Inventur ist am 04.01.2027 um 9 Uhr", "Häng ans Schwarze Brett: Inventur ist am 04.01.2027 um 9 Uhr"],
  ])("%s → %s", (von, nach) => expect(f(von).satz).toBe(nach));
  it("nicht eindeutig : der Satz bleibt, wie er war", () => {
    for (const t of ["Alba Testmann fällt am 29.12. aus, Ersatz ist schon da", "Alba Testmann und Joris Fernbach fallen am 29.12. aus, wir brauchen Ersatz", "Wir brauchen in Testdorf BÜ noch 2 Leute bis zum 30.12.", "Alba Testmann fällt aus, Ersatz am Montag oder am Dienstag", "Ob das klappt, weiß keiner"]) expect(f(t).satz).toBe(t);
    expect(f("Kannst du Enno Sandmark sagen, dass sie ihren Schlüssel mitbringen soll").satz).toMatch(/ihren Schlüssel/u);
  });
  it("Zahlen und Daten in Worten ; der Punkt eines Datums bleibt", () => { expect(geschrieben("am dritten ersten kommt der kombi vier", W)).toBe("am 3.1. kommt der Kombi 4"); expect(geschrieben("der bus kommt in zwei tagen", W)).toBe("der bus kommt in zwei tagen"); expect(ohnePunkt("bis zum 30.12.")).toBe("bis zum 30.12."); expect(ohnePunkt("Alles klar.")).toBe("Alles klar"); });
});
describe("« ich » einer Kollegin aus dem Büro", () => {
  it("ihre Verspätung, ihr Urlaub, ihre Termine : nichts wird eingetragen, und Wily sagt warum", () => { for (const t of ["Ich komme heute eine Stunde später", "Ich nehme nächste Woche Montag Urlaub, trägt das jemand ein?", "Hab ich am Montag eigentlich noch einen Termin?"]) { const r = f(t); expect(r.satz).toBe(null); expect(r.wahl).toEqual([]); expect(r.titel).toContain("Kim Büroname"); expect(r.hinweis).toContain("nicht in der Liste der Mitarbeiter"); } });
  it("steht sie in der Liste, ist sie gemeint ; nennt sie jemand anderen, geht es um den ; die eigene Nachricht bleibt", () => { expect(f("Ich komme heute eine Stunde später", { von: "Oda Skizze" }).satz).toBe("Oda Skizze kommt heute eine Stunde später"); expect(f("Ich glaube, Enno Sandmark kommt heute später").satz).toMatch(/Enno Sandmark/u); expect(f("Ich komme heute später", { mein: true }).satz).toBe("Ich komme heute später"); });
  it("ohne gelesene Mitarbeiterliste sagt Wily das nicht", () => { expect(f("Ich komme heute eine Stunde später", { woerter: { personen: [], baustellen: [] } }).satz).toBe("Kim Büroname kommt heute eine Stunde später"); });
});
