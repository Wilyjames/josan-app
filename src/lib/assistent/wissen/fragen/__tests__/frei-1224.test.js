// S1 · « Fragen ohne Grenze », zweiter Teil : die freie Frage (leser/frei.js) und die letzten Sätze ohne Antwort. Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, id, text, jede } from "./hilfe-neu-1224.js";
import { fragenStellen, freiStellen, darfFrage } from "../index.js";
import { freiFinden, FREI } from "../leser/frei.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";

const K = (drole) => ({ drole, person: { name: "Muster Büro" } });
const frei = (drole, t, w = welt()) => { const s = schriftlich(t, { personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"], baustellen: ["Bahnhof Muster", "Gleis Beispiel"] }, drole); return fragenStellen(s, K(drole), w, { roh: t }) || freiStellen(s, K(drole), w, { roh: t }); };
const soll = (drole, l) => { for (const [t, ziel, ...teile] of l) it(`${drole} · ${t}`, () => { const e = frei(drole, t); expect(id(e)).toBe(ziel); for (const x of teile) expect(text(e)).toContain(x); }); };

describe("Der Satz selbst : Gegenstand, Filter, Zeitraum, Maß, Reihenfolge", () => {
  soll("statistiker", [
    ["Welche Baustelle hat die meisten Stunden?", "frei-f1", "Am meisten: Bahnhof Muster, 82,5 h."],
    ["Welcher Kunde hat die meisten Schichten?", "frei-f1", "Muster AG, 17 Schichten"],
    ["Wie viel Prozent der Schichten sind bestätigt?", "frei-f1", "17 von 17 Schichten"],
    ["Wie viele Schichten pro Mitarbeiter?", "frei-f1", "Im Schnitt 5,7 Schichten je Person"],
    ["Wie viele Baustellen hatten wir dieses Jahr?", "frei-f1", "Im Jahr 2026: 2 Baustellen."],
    ["Welcher Monat war der stärkste?", "frei-f1", "Dezember 2026"],
    ["Wie ist die Auslastung?", "frei-f1", "60 Prozent"],
    ["Welche Baustelle ist die teuerste?", "wi-f15", "Am meisten kostet Gleis Beispiel"],
  ]);
  soll("teamleiter", [
    ["Wo ist der Treffpunkt morgen in Bahnhof Muster?", "frei-f2", "Treffpunkt: Tor Nord."],
    ["Welche Schichten sind am Donnerstag offen?", "frei-f2", "1 Posten ohne Person"],
    ["Wann hatte Max Muster zuletzt frei?", "frei-f1", "zuletzt am Sonntag, 13.12.2026 frei"],
    ["Hat Beispiel Ben am Montag Zeit?", "plan-f17", "abwesend"],
  ]);
  soll("einsatzleiter", [
    ["Welche Baustellen haben keinen Treffpunkt?", "frei-f2", "Keine Baustelle ohne Treffpunkt."],
    ["Wo fehlt der Ansprechpartner?", "frei-f2", "2 Baustellen ohne Ansprechpartner"],
    ["Wie viele Sipos brauche ich am Freitag?", "frei-f8", "1 besetzt, 0 offen"],
    ["Welche Funktion fehlt am Freitag?", "frei-f8", "1 Posten ist offen: 1 ohne Funktion.", "Bahnhof Muster, niemand eingeteilt, Funktion fehlt"],
    ["Was ist für Bahnhof Muster geplant?", "plan-f13", "auf Bahnhof Muster"],
    ["Ist der Plan für nächste Woche fertig?", "plan-f28", "KW 52"],
  ]);
  soll("qm", [
    ["Wo passieren die meisten Fehler?", "frei-f4", "Gleis Beispiel, 3 Abweichungen"],
    ["Wie viele Abweichungen haben wir geschlossen?", "frei-f4", "1 Abweichung abgeschlossen"],
    ["Welche Abweichung ist die schlimmste?", "frei-f4", "Schwere hoch"],
  ]);
  soll("projektmanager", [
    ["Wie steht Muster-Projekt?", "frei-f5", "noch 8 Schichten im Plan"],
    ["Welche Projekte haben keinen Plan?", "frei-f5", "2 Projekte ohne Schichten im Plan"],
    ["Welches Projekt hat die meisten Stunden?", "frei-f5", "Muster-Projekt, 127,5 h"],
  ]);
  soll("lnb", [["Welche LN kann ich abrechnen?", "frei-f3", "1 Leistungsnachweis angenommen"], ["Welche LN sind älter als zwei Wochen?", "frei-f3", "älter als 14 Tage"]]);
  soll("unterkunft", [["Wann ist die nächste Übergabe?", "frei-f9", "Freitag, 18.12.2026"], ["Welche Buchung muss ich verlängern?", "frei-f9", "Vertrag bis 22.12.2026"], ["Wer zieht am Freitag aus?", "unt-f8"]]);
  soll("fahrgemeinschaft", [["Ist die Fahrt nach Gleis Beispiel bestätigt?", "frei-f6", "Beispiel Ben nach Gleis Beispiel, Bestätigt"]]);
});
describe("Nie geraten, nie eine falsche Null, nie ohne Recht", () => {
  it("ein Wort, das niemand kennt : keine Antwort", () => { for (const t of ["Welche Schicht hat blaue Elefanten?", "Wie viele Schichten hat der Mond?", "Welche Abweichung riecht nach Lakritz?"]) expect(freiFinden(t), t).toBe(null); });
  it("ohne Profil des Büros gibt es keine freie Frage", () => expect(freiStellen("Welche Baustelle hat die meisten Stunden?", { person: { name: "Max Muster" } }, welt())).toBe(null));
  it("das Recht ist die Ansicht des Gegenstands", () => { expect(darfFrage("frei-f3", { drole: "statistiker" })).toBe(false); expect(darfFrage("frei-f5", { drole: "fuhrpark" })).toBe(false); expect(frei("statistiker", "Wie viele Leistungsnachweise hatten wir im November?").refus.code).toBe("kein_recht"); });
  it("wer nur eigene Abweichungen sieht, hört nicht « keine »", () => { const e = frei("statistiker", "Wie viele Abweichungen gab es im Dezember?"); expect(text(e)).toContain("Von dir gemeldet"); expect(text(e)).toContain("nur, was du selbst gemeldet hast"); });
  it("ohne Register : nicht gelesen, keine Null", () => expect(frei("qm", "Wie viele Abweichungen haben wir geschlossen?", { ...welt(), abweichungen: null }).antwort.gemessen).toBe(false));
  it("ohne geladenen Plan : keine Null", () => expect(text(frei("statistiker", "Welche Baustelle hatte im März 2025 die meisten Stunden?"))).toContain("kein Wochenplan geladen"));
  it("jeder Leser hat Titel, Quelle und Ansicht", () => { for (const [k, L] of Object.entries(FREI)) { expect(L.titel && L.quelle && L.ansicht, k).toBeTruthy(); expect(typeof L.leser, k).toBe("function"); } });
});
it("ein Haus, das es nicht gibt, ist keine Person", () => { const e = frei("unterkunft", "Wer wohnt im Haus Erfunden?"); expect(text(e)).toContain("Diese Unterkunft finde ich nicht"); expect(text(e)).toContain("Haus Muster"); expect(text(e)).not.toContain("Person"); expect(text(frei("unterkunft", "Wer wohnt in Haus Muster?"))).toContain("Max Muster"); });
describe("Was die App nicht führt, sagt sie", () => {
  jede("lnb", [["Wie lange dauert es bis der Kunde unterschreibt?", "koo-f7", "misst die App nicht"]]);
  jede("projektmanager", [["Wie ist der Baufortschritt?", "koo-f7", "nicht als Zahl"], ["Welche Betra haben wir?", "pro-f13", "Betra"]]);
  it("auch auf dem Telefon", () => { const s = schriftlich("Wie ist das Wetter morgen?"); expect(s).toMatch(/^⇢ma-f90 wetter/); expect(text(fragenStellen(s, { person: { name: "Max Muster" } }, welt()))).toContain("Das Wetter lese ich nicht."); });
  it("eine Regel gilt für den ganzen Satz", () => { expect(schriftlich("Welche Baustelle kostet am meisten Kraftstoff?", null, "kraftstoff")).not.toContain("wi-f15"); expect(id(frag("chefin", "Wie viele Leute haben wir?"))).toBe("pers-f9"); });
});
