// A5 · quarante phrases du Lohn tapées dans l'app (Lohnbuchhaltung, Geschäftsführung) : celles-ci répondaient à côté ou pas du tout. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { jede, frag, id, text, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const FAELLE = [
  ["Wer hat im Dezember zu wenig Stunden?", "lohn-f6", "Dezember 2026: Bei 1 Person liegt die Ist-Zeit ohne Entscheidung unter dem Plan"],
  ["Warum ist das Netto von Max Muster kleiner?", "lohn-f13", "Im November 2026 sind es 250,00 € weniger als im Oktober 2026"],
  ["Warum ist der Lohn von Max Muster im November niedriger als im Oktober?", "lohn-f13", "250,00 € weniger"],
  ["Wie hoch ist das Netto von Max Muster im November?", "lohn-f14", "1.750,00 €"],
  ["Ist der November geschlossen?", "lohn-f2", "Ja, November 2026 ist geschlossen, seit 05.12.2026."],
  ["Ist der Dezember schon abgeschlossen?", "lohn-f2", "Nein, Dezember 2026 ist noch offen. 4 Punkte halten den Abschluss auf."],
  ["Ist der letzte Monat zu?", "lohn-f2", "Ja, November 2026"],
  ["Welchen Stundenlohn hat Max Muster?", "lohn-f17", "Max Muster bekommt 16,50 € je Stunde."],
  ["Wer hat noch keine Lohnabrechnung für November?", "lohn-f20", "November 2026: Für 1 von 3 Personen"],
  ["Wann wurde die DATEV-Datei zuletzt erstellt?", "lohn-f10", "Die letzte DATEV-Datei ist vom 08.12.2026, 13:00 Uhr (Dezember 2026, Baustelle)."],
  ["Wer war im November krank und bekommt Lohnfortzahlung?", "lohn-f14", "keine bezahlte Abwesenheit"],
  ["Wer hat Überstunden?", "lohn-f14", "Niemand hat bezahlte Überstunden"],
  ["Wer hat Überstunden im November?", "lohn-f14", "Niemand hat bezahlte Überstunden"],
  ["Welche Schichten zählen mit null Euro?", "lohn-f17", "2 Schichten zählen mit 0 €"],
  ["Welche Schichten zählen mit 0 €?", "lohn-f17", "2 Schichten zählen mit 0 €"],
  ["Wie viel VMA bekommt Max Muster?", "lohn-f19", "Max Muster, November 2026: keine Verpflegung"],
  ["Was steht auf dem Stundenkonto von Max Muster?", "lohn-f8", "Auf dem Arbeitszeitkonto von Max Muster stehen 2 Std."],
  ["Wer verdient mehr als im letzten Monat?", "lohn-f13", "Niemand bekommt mehr als im Oktober 2026"],
  ["Wer bekommt weniger als im letzten Monat?", "lohn-f13", "1 Person bekommt weniger als im Oktober 2026"],
  ["wer kriegt zu viel", "lohn-f13", "Niemand bekommt mehr als im Oktober 2026"],
  ["Wurde der Lohn von Max Muster freigegeben?", "lohn-f16", "Der Lohn von Max Muster ist"],
  ["Ist der Lohn von Max Muster im November schon freigegeben?", "lohn-f16", "November 2026: Der Lohn von Max Muster ist"],
  ["Sind alle Löhne im November freigegeben?", "lohn-f16", "freigegeben"],
  ["Welche Löhne sind noch nicht freigegeben?", "lohn-f16", "freigegeben"],
  ["Wurde der Lohn von Max Muster schon überwiesen?", "lohn-f16", "für November 2026 ist als bezahlt eingetragen, am 10.12.2026"],
  ["Hat Beispiel Ben seinen Lohn schon bekommen?", "lohn-f16", "ist noch nicht als bezahlt eingetragen"],
  ["Sind die Löhne im November schon überwiesen?", "lohn-f16", "Bei 1 von 2 Personen ist der Lohn noch nicht als bezahlt eingetragen"],
  ["Was muss ich heute im Lohn machen?", "lohn-f2", "4 Punkte halten den Abschluss auf"],
  ["Wie viel Kraftstoff wird im November vom Lohn abgezogen?", "lohn-f14", "kein Abzug für Kraftstoff"],
  ["Welche Abzüge gibt es im November?", "lohn-f14", "150,00 € Abzüge bei 1 Person"],
  ["Stimmt der Lohn von Max Muster?", "lohn-f3", "Punkte sind noch offen"],
  ["lohn max november", "lohn-f14", "Max Muster, November 2026: 1.750,00 €."],
  ["Was kostet uns der November an Lohn?", "lohn-f14", "2 Personen der Baustellen, November 2026"],
  ["Wer fehlt noch in der DATEV-Datei?", "lohn-f16", "freigegeben"],
  ["Welche Ist-Zeiten muss ich noch prüfen?", "lohn-f4", "Ist-Zeit"],
  ["Gibt es offene Ist-Zeiten?", "lohn-f4", "Ist-Zeit"],
  ["Sind noch Ist-Zeiten offen?", "lohn-f4", "Ist-Zeit"],
  ["Sind im November alle Ist-Zeiten da?", "lohn-f4", "November 2026: Es gibt noch keine beendete Schicht"],
  ["Wie viel Lohn zahlen wir für Gleis Beispiel?", "lohn-f14", "Gleis Beispiel, November 2026: 1.100,00 € Lohn in 10 Schichten."],
  ["Wie hoch sind die Lohnkosten für Bahnhof Muster im November?", "lohn-f14", "Bahnhof Muster, November 2026: 2.000,00 €"],
  ["Lohn pro Baustelle", "lohn-f14", "2 Baustellen, November 2026: 3.100,00 € Lohn in 30 Schichten."],
  ["Welche Löhne sind noch offen?", "lohn-f16", "freigegeben"],
  ["Welche Abrechnung fehlt?", "lohn-f20", "Abrechnung"],
  ["Welche Abrechnungen fehlen noch für November?", "lohn-f20", "November 2026"],
  ["Ist der November fertig?", "lohn-f2", "November 2026"],
  ["Was ist die Summe der Löhne im November?", "lohn-f14", "November 2026"],
  ["Welche Spesen gibt es?", "lohn-f19", "Verpflegung"],
  ["Wer hatte unbezahlten Urlaub?", "pers-f20", "unbezahlt frei"],
  ["Welche Zeiten muss ich noch prüfen?", "lohn-f4", "Ist-Zeit"],
  ["Wer hat keine DATEV-Nummer?", "lohn-f10", "DATEV-Personalnummer"],
  ["Warum bekommt Max Muster null Euro?", "lohn-f17", "Max Muster"],
  ["Hat Max Muster zu wenig Lohn bekommen?", "lohn-f3", "Max Muster"],
  ["Wie viel Nachtzuschlag bekommt Max Muster?", "lohn-f21", "Max Muster, November 2026"],
  ["Wann bekommen die Leute ihr Geld?", "lohn-f16", "bezahlt"],
  ["Zeig mir den Nachweis von Max Muster für Dezember", "lohn-f11", "Max Muster"],
];
const geld = (f) => { const G = structuredClone(welt().fragen["lohnGeld|2026-11"].wert); f(G.jetzt.zeilen); return mit("lohnGeld", G); };

describe("Lohnbuchhaltung", () => jede("lohn", FAELLE));
describe("Geschäftsführung", () => jede("chefin", FAELLE));

describe("Lohn, die Listen", () => {
  it("Abzüge nach Art, Rückzahlung als « zurück », nicht gelesen ist keine Null", () => {
    const w = geld((z) => { z[0].abzugJe = { Kraftstoff: 40, Vorschuss: 110 }; z[1].abzugJe = { Kraftstoff: -15 }; z[1].abzuege = -15; });
    expect(text(frag("lohn", "Wie viel Kraftstoff wird im November vom Lohn abgezogen?", w))).toMatch(/25,00 € Abzüge für Kraftstoff bei 2 Personen\.\nMax Muster: 40,00 €\nBeispiel Ben: 15,00 € zurück/);
    expect(text(frag("lohn", "Welche Abzüge gibt es im November?", w))).toContain("Max Muster: 150,00 € (Kraftstoff 40,00 €, Vorschuss 110,00 €)");
    const G = structuredClone(welt().fragen["lohnGeld|2026-11"].wert); G.jetzt.nichtGelesen = ["Kraftstoff"];
    expect(frag("lohn", "Wie viel Kraftstoff wird im November vom Lohn abgezogen?", mit("lohnGeld", G)).antwort.gemessen).toBe(false);
  });
  it("Lohnfortzahlung : Name und Betrag, nie der Grund", () => {
    const t = text(frag("lohn", "Wer war im November krank und bekommt Lohnfortzahlung?", geld((z) => { z[0].katBetrag = 240; })));
    expect(t).toContain("240,00 € für bezahlte Abwesenheit bei 1 Person"); expect(t).toContain("Max Muster: 240,00 €"); expect(t).not.toMatch(/krank/i);
  });
  it("Überstunden : die des Lohn-Monats, je Person", () => expect(text(frag("lohn", "Wer hat im November Überstunden gemacht?", geld((z) => { z[0].uezStd = 6.5; })))).toMatch(/1 Person hat bezahlte Überstunden, zusammen 6,5 h\.\nMax Muster: 6,5 h/));
  it("Lohn bezahlt : ohne diese Tür steht es nicht in der App, ungelesen ist kein Nein", () => {
    expect(text(frag("lohn", "Wurde der Lohn von Max Muster schon überwiesen?", mit("lohnBezahlt", { da: false })))).toContain("steht nicht in der App"); expect(frag("lohn", "Sind die Löhne schon bezahlt?", mit("lohnBezahlt", null)).antwort.gemessen).toBe(false);
    expect(text(frag("lohn", "Sind die Löhne schon bezahlt?", mit("lohnBezahlt", { da: true, liste: [{ monat: "2026-11", person: "m1", bezahltAm: "2026-12-10", zurueck: true }] })))).toContain("Bei 2 von 2 Personen");
  });
  it("mehr als im Monat davor : ohne Stundensatz wird niemand verglichen", () => {
    const t = text(frag("lohn", "Wer verdient mehr als im letzten Monat?", geld((z) => { z[0].auszahlung = 2300; })));
    expect(t).toContain("Max Muster: 300,00 € mehr (2.300,00 €, davor 2.000,00 €)"); expect(t).toContain("1 Person ist nicht verglichen"); expect(t).toContain("Dezember 2026 läuft noch");
  });
});

const ANDERE2 = ["teamleiter", "einsatzleiter", "verwaltung", "qm", "statistiker", "projektmanager", "lnb", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft"];
describe("Lohn, die Rechte", () => {
  it("wer die Beträge nicht sieht, bekommt keinen Betrag und keinen Stundensatz-Hinweis", () => {
    const ANDERE = ["teamleiter", "einsatzleiter", "verwaltung", "qm", "statistiker", "projektmanager", "lnb", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft"];
    for (const d of ANDERE) for (const [t] of FAELLE) { const e = frag(d, t); if (e && id(e) === "wi-f35") { if (d !== "statistiker") continue; expect(text(e)).toMatch(/^November 2026: [\d.,]+ € Arbeitskosten\./); expect(text(e)).not.toMatch(/Muster|Ben|Anna/); continue; } /* die Summe der Firma steht auf seinem Schirm ; für Teamleiter und Projektmanager liest die Quelle nichts (statistik-zahlen-1224.test.js) */ if (e) expect(`${d} ${t} ${text(e)}`).not.toMatch(/\d,\d\d €/); }
  });
  it("den Stundensatz nennt Wily nur Lohn, Geschäftsführung und Administrator, so wie der Schirm (Chef, 24.12., 21:39)", () => {
    for (const d of ["lohn", "chefin", "master"]) { const t = text(frag(d, "Welchen Stundenlohn hat Max Muster?")); expect(t).toContain("Gilt ab 01.10.2026"); expect(t).toContain("325 BÜP: 19,00 € je Stunde"); expect(t).not.toContain("100 SI"); }
    const G = structuredClone(welt().fragen["lohnGeld|2026-11"].wert); G.saetze = null; expect(frag("lohn", "Welchen Stundenlohn hat Max Muster?", mit("lohnGeld", G)).antwort.gemessen).toBe(false);
  });
  it("fehlt kein Stundensatz, steht auch kein « Was jetzt? » da", () => { expect(frag("lohn", "Welchen Stundenlohn hat Max Muster?").antwort.jetzt).toBeUndefined(); expect(frag("lohn", "Welchen Stundenlohn hat Beispiel Ben?").antwort.jetzt).toHaveLength(2); });
  it("im anderen Beruf behält das Wort seinen Sinn", () => { expect(id(frag("teamleiter", "Wer hat Überstunden im Dezember?"))).toBe("lohn-f8"); expect(id(frag("fuhrpark", "Wer hat noch keine Abrechnung?") || {})).not.toBe("lohn-f2"); });
});
