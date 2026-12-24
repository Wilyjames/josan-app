// S5 · 24.12.2026 — die Sätze aus der Messung der 60 häufigen Sätze, die neben der Frage lagen (docs/plan-1217/planspiel-direkt-1223/prets/WILY-60-PHRASES-1224.md auf dem Bus). Alles erfunden.
import { describe, it, expect } from "vitest";
import { ausNebensatz } from "../../modules/assistent/unterwegs.js"; import { unterwegsMa } from "../../modules/assistent/unterwegsMa.js";
import { kurzSatz } from "../../modules/assistent/voll1224/schickDas.js"; import { frageLesen } from "../../modules/planspielFassung/josan/frage.js";
const kontext = { person: { name: "Anna Musterfrau", maId: "m1" } }, jetzt = new Date("2026-12-24T09:00:00Z"), ma = (q) => unterwegsMa(q, { kontext, jetzt }), kopf = (q) => { const r = ma(q); return r && r.f ? r.f.saetze[0].text : r && r.satz; };
describe("Büro", () => {
  it("die Nachricht bleibt richtiges Deutsch", () => {
    expect(ausNebensatz("dass er morgen um 6 Uhr da sein soll", { anPerson: true })).toBe("du sollst morgen um 6 Uhr da sein");
    expect(ausNebensatz("dass er sein Werkzeug mitnehmen soll", { anPerson: true })).toBe("du sollst dein Werkzeug mitnehmen"); expect(ausNebensatz("dass er seine Schuhe holen muss", { anPerson: true })).toBe("du musst deine Schuhe holen");
  });
  it("« was ist wichtig » meint die eigene Liste, nicht ein Handbuch", () => { for (const q of ["Was ist heute wichtig?", "Was ist wichtig?", "Worauf muss ich heute achten?", "Was gibt es Neues?"]) expect(frageLesen(q), q).toEqual({ art: "liegt" }); expect(frageLesen("Was ist bei der Einweisung wichtig?")).toBe(null); });
  it("Woche, Kosten, Probleme", () => {
    for (const [q, s] of [["Ist die nächste Woche voll besetzt?", "Sind nächste Woche noch Posten offen?"], ["Ist nächste Woche alles besetzt?", "Sind nächste Woche noch Posten offen?"], ["Was kostet uns die Woche?", "Was haben wir diese Woche ausgegeben?"], ["Was kosten wir diesen Monat?", "Was haben wir diesen Monat ausgegeben?"], ["Welche Kosten hatten wir letzten Monat?", "Was haben wir letzten Monat ausgegeben?"], ["Was ist diese Woche schiefgelaufen?", "Welche Baustelle hatte diese Woche die meisten Probleme?"], ["Was lief letzte Woche schlecht?", "Welche Baustelle hatte letzte Woche die meisten Probleme?"]]) expect(kurzSatz(q), q).toEqual({ satz: s });
    for (const q of ["Ist die Baustelle Musterstadt nächste Woche besetzt?", "Was kostet uns die Schutzausrüstung in diesem Jahr?", "Welche Probleme gibt es in Musterstadt?"]) expect(kurzSatz(q), q).toBe(null);
  });
});
describe("Mitarbeiter", () => {
  it("frei nehmen : der Tag geht mit", () => { expect(kopf("Ich brauche morgen frei")).toBe("Beantrage Urlaub für morgen"); expect(kopf("Ich möchte am Freitag frei")).toBe("Beantrage Urlaub für Freitag"); expect(kopf("Ich brauche Urlaub")).toBe("Urlaub beantragen"); expect(kopf("Ich möchte Urlaub vom 04.01. bis 08.01.")).toBe("Urlaub beantragen"); });
  it("Stunden, Tanken, Unterlagen", () => {
    for (const q of ["Meine Stunden stimmen nicht", "Meine Stunden sind falsch", "Mir fehlen Stunden", "Ist mein Stundenzettel falsch?"]) expect(kopf(q), q).toMatch(/selbst richtigstellen/); expect(kopf("Wo trage ich meine Stunden ein?")).toMatch(/trägst du selbst ein/);
    expect(kopf("Ich habe getankt")).toMatch(/Beleg reichst du im Bereich Tank ein/); for (const q of ["Welche Dokumente fehlen mir?", "Fehlt eine Unterlage von mir?"]) expect(kopf(q), q).toBe("Welche Nachweise fehlen mir?"); expect(ma("Wie viele Stunden habe ich diese Woche?")).toBe(null);
  });
});
