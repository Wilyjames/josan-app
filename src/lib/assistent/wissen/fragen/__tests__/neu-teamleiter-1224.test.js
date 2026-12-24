// S1-FRAGEN · zwanzig neue Fragen für den Teamleiter (24.12.), wie man spricht : ein Test je Frage. Was die Tageslage oder die Aufgabenliste schon gut beantwortet, steht im Bericht, nicht hier.
import { describe, it, expect, afterEach } from "vitest";
import { jede, frag, id } from "./hilfe-neu-1224.js";
import { namenImSatz } from "../personFrage.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { passtZurFrage } from "../../../../../modules/assistent/kiFluss.js";

describe("Teamleiter", () => {
  jede("teamleiter", [
    ["wer is heute in meinem team krank gemeldet", "plan-f8", "1 Person ist im ganzen Betrieb abwesend"], ["Wer arbeitet am Wochenende?", "plan-f1", "Wochenende (19.12.2026 und 20.12.2026)"], ["Wer hat noch Urlaub zu bekommen?", "pers-f5", "kein_recht"], ["Kann Max Muster am Montag arbeiten?", "plan-f17", "Max Muster ist am Montag, 21.12.2026 frei"],
    ["was hab ich heute zu tun", "koo-f1", "Aufgabe"], ["Wer hat die Nachricht nicht gelesen?", "kom-f3", "2 Personen haben eine geänderte Schicht"], ["Wie viele Leute fehlen nächste Woche?", "plan-f6", "KW 52"], ["Wer hat diese Woche die meisten Stunden?", "plan-f18", "am meisten, 15 h"], ["Gab es gestern einen Unfall?", "qm-f10", "kein_recht"],
    ["Wer hat Nachtschicht am Freitag?", "plan-f9", "Freitag, 18.12.2026: 1 Person"], ["Ist Max Muster heute auf der Baustelle?", "plan-f17", "Max Muster arbeitet am Mittwoch, 16.12.2026"], ["Wo arbeitet Beispiel Ben morgen?", "plan-f1", "Beispiel Ben arbeitet am Donnerstag, 17.12.2026"], ["Wer hat bald Geburtstag", "pers-f16", "Bei niemandem ist einer eingetragen."],
    ["Welche Baustelle ist am größten?", "plan-f25", "Die meisten Leute hat Gleis Beispiel, 2 Personen"], ["wieviel stunden hat max muster im dezember", "plan-f12", "Max Muster ist für"], ["Wer hatte gestern Dienst?", "plan-f1", "2026-12-15"], ["Qui est absent cette semaine ?", "plan-f8", "KW 51"], ["Wer kommt neu ins Team?", "pers-f10", "Bei niemandem ist der Eintritt eingetragen"],
  ]);
  it("die wenigsten Leute, und eine Woche ohne Plan ist keine Null", () => { const e = frag("teamleiter", "Welche Baustelle hat diese Woche die wenigsten Leute?"); expect(id(e)).toBe("plan-f25"); expect(e.antwort.kopf).toContain("wenigsten Leute hat Bahnhof Muster, 1 Person"); expect(frag("teamleiter", "Welche Baustelle ist im Juni am größten?").antwort.kopf).toContain("noch keinen Wochenplan"); });
  it("ein gewöhnliches Wort ist kein Name", () => { for (const t of ["Wer fährt allein?", "Welche Fahrt fällt aus?", "Welcher LN hat falsche Stunden?", "Welcher Scan ist unklar?", "wer hat sonntags gearbeitet"]) expect(namenImSatz(t, ["Max Muster"]), t).toEqual([]); expect(namenImSatz("Hat Muster Urlaub?", ["Max Muster"])[0].name).toBe("Muster"); });
});

describe("der Verweis auf ein Handbuch", () => {
  const eins = { titel: "Team", woerter: ["mitarbeiter"] }, buero = { drole: "chefin" };
  afterEach(() => _readFromFuerBank({}));
  it("Schalter aus : wie gestern", () => expect(passtZurFrage(eins, "Wer ist mein bester Mitarbeiter?", buero)).toBe(true));
  it("Schalter an : eine Frage nach Daten zitiert kein Handbuch wegen eines einzigen Wortes", () => {
    _readFromFuerBank({ "josan:zwilling_eins_1223": "an" }); expect(passtZurFrage(eins, "Wer ist mein bester Mitarbeiter?", buero)).toBe(false); expect(passtZurFrage(eins, "Wie lege ich einen Mitarbeiter an?", buero)).toBe(true); expect(passtZurFrage(eins, "Wer ist mein bester Mitarbeiter?", { drole: null })).toBe(true);
    expect(passtZurFrage({ titel: "Urlaubsantrag stellen", woerter: ["urlaubsantrag", "mitarbeiter"] }, "Wann muss der Urlaubsantrag da sein?", buero)).toBe(true);
  });
});
