// S1 24.12.2026 : die Antwort auf GENAU diese Frage (542 Sätze gelesen, etwa 50 lagen daneben). Clé josan:zwilling_eins_1223.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";
import { mit } from "./hilfe-neu-1224.js";
const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Anna Musterfrau", "Beispiel Ben"] };
const frag = (p, t, w = welt()) => { const ma = p === "ma"; return fragenStellen(schriftlich(t, W, ma ? null : p), ma ? { person: { name: "Max Muster", maId: "m1" } } : { drole: p, person: { name: "Muster Büro" } }, w, { roh: t }); };
const kopf = (e) => (e.refus ? `REFUS ${e.refus.text}` : e.antwort.kopf);
describe("Wily antwortet auf die Frage, nicht daneben", () => {
  it.each([
    ["einsatzleiter", "Wer ist am längsten nicht eingeplant?", "nb-f1", "Am längsten ohne Schicht: Anna Musterfrau"],
    ["einsatzleiter", "Wie lange geht die Schicht in Gleis Beispiel?", "nb-f2", "von 22:00 bis 06:00 Uhr, 8 Stunden"],
    ["teamleiter", "Wann ist Schichtende heute?", "nb-f2", "die letzte endet um 06:00 Uhr am nächsten Tag"],
    ["einsatzleiter", "Welcher Mitarbeiter hat noch nie in Gleis Beispiel gearbeitet?", "nb-f4", "2 Personen haben im geladenen Plan noch nie auf Gleis Beispiel gearbeitet."],
    ["unterkunft", "Wie viele Nächte war Max Muster im Hotel?", "nb-f3", "10 Nächte in einer Unterkunft"],
    ["fahrgemeinschaft", "Welche Fahrten sind morgen?", "fg-f1", "1 Fahrt ist eingetragen"],
    ["fahrgemeinschaft", "Welche Fahrgemeinschaft ist voll?", "fg-f5", "Kein Auto ist voll."],
    ["fahrgemeinschaft", "Wer ist heute zu spät losgefahren?", "koo-f7", "führt die App nicht"],
    ["kraftstoff", "Wie viele Tankanfragen gab es diese Woche?", "nb-f8", "3 Tankanfragen wurden gestellt."],
    ["kraftstoff", "Welche Belege sind doppelt?", "nb-f9", "Kein Tankbeleg ist doppelt, geprüft sind 2."],
    ["kraftstoff", "Was habe ich heute genehmigt?", "nb-f6", "Von dir ist keine genehmigte Tankanfrage eingetragen."],
    ["lnb", "Welche Baustelle hat die meisten offenen LN?", "nb-f10", "hat Bahnhof Muster: 6."],
    ["lnb", "Ist KW 50 komplett?", "ln-f11", "5 Tage brauchen einen Leistungsnachweis"],
    ["lnb", "Was habe ich heute geprüft?", "nb-f11", "Du hast keinen Leistungsnachweis geprüft."],
    ["lohn", "Wessen Lohn ist gestiegen?", "lohn-f13", "Niemand bekommt mehr als im Oktober 2026."],
    ["lohn", "Wie viele Urlaubstage hatte Beispiel Ben?", "pers-f5", "Beispiel Ben hat 2026 schon"],
    ["master", "Wer ist gerade online?", "sys-f4", "Wer die App gerade offen hat, sehe ich nicht."],
    ["master", "Welche Rolle darf den Plan schreiben?", "nb-f13", "Den Wochenplan dürfen bearbeiten: Administrator, Geschäftsführung, Einsatzleitung."],
    ["master", "Gibt es doppelte Mitarbeiter?", "sys-f5", "1 Stelle ist doppelt"],
    ["qm", "Welche Lehren haben wir gezogen?", "nb-f16", "1 Lehre ist festgehalten und gilt."],
    ["qm", "Wer hat keine gültige Tauglichkeit?", "pers-f1", "Untersuchungen nenne ich hier nicht."],
    ["unterkunft", "Welche Unterkunft ist voll?", "unt-f2", "Kein Haus ist voll."],
    ["projektmanager", "Welche Projekte sind fertig?", "nb-f17", "Noch kein Projekt ist zu Ende."],
    ["chefin", "Was hat sich seit gestern geändert?", "dok-f3", "Seit 15.12.2026"],
    ["fuhrpark", "Wer hat einen abgelaufenen Führerschein?", "fz-f4", "1 Person hat einen abgelaufenen Führerschein."],
    ["statistiker", "Wie viele Nachtschichten hatten wir diesen Monat?", "plan-f9", "6 Nächte im Plan, von 2 Personen."],
    ["chefin", "Wie viele Schichten haben wir im Dezember für Muster AG?", "plan-f13", "Dezember 2026 für Muster AG"],
    ["ma", "Kann ich früher gehen?", "ma-f90", "entscheidet die Einsatzleitung"],
    ["ma", "Wurde meine Schicht abgesagt?", "ma-f30", "Nein, deine nächste Schicht steht im Plan"],
    ["ma", "Hat sich mein Plan geändert?", "ma-f30", "Keine Schicht wartet auf eine neue Bestätigung"],
  ])("%s · %s", (p, t, id, soll) => { const e = frag(p, t); expect(e.frageStand.id).toBe(id); expect(kopf(e)).toContain(soll); });
  it("eine Firma, die niemand kennt : gesagt, nie die Zahl für alle", () => {
    for (const [p, t] of [["chefin", "Wie viele Schichten haben wir im Dezember für Nirgends AG?"], ["lnb", "Welche LN sind für Nirgends GmbH offen?"], ["statistiker", "Wie viele Leute arbeiten für Nirgends AG?"]]) expect(kopf(frag(p, t)), t).toMatch(/^„Nirgends (?:AG|GmbH)“ finde ich nicht/);
  });
  it("ein halber Name in einem Bindestrich-Wort oder vor AG bleibt, wie er ist", () => {
    const w = { baustellen: ["Probeheim Bf", "Musterstadt Gbf"], personen: ["Max Eins"] };
    expect(schriftlich("Erkläre mir die Zuschläge von Bruno Probst-Probe", w, "lohn")).not.toContain("Probeheim"); expect(schriftlich("Welche Aufträge haben wir von Muster AG?", w, "projektmanager")).not.toContain("Musterstadt");
  });
  it("gelesen und leer ist nie « der Server antwortet nicht »", () => { const e = frag("fahrgemeinschaft", "Wo ist noch ein Platz frei?", mit("fahrtListe", (() => { const f = welt().fragen.fahrtListe.wert; return { ...f, gemeinschaften: f.gemeinschaften.map((g) => ({ ...g, plaetze: null })) }; })())); expect(e.antwort.gemessen).toBe(true); });
});
