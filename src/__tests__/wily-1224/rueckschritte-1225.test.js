// S1, 25.12.2026 — in der gebauten App gemessen : Fragen, die an den falschen Leser gingen, wie ein Auftrag klangen oder das Fahrzeug von eben bekamen. Alle Namen erfunden.
import { describe, it, expect } from "vitest";
import { nachfrageLesen } from "../../lib/assistent/wissen/fragen/relance1224.js";
import { freieFrage, istFreieFrage } from "../../lib/assistent/freieSaetze1225.js";
import { istAenderungsauftrag } from "../../lib/assistent/auftragOffen1224.js";
import { andereWoche } from "../../modules/planspielFassung/josan/frage.js";

const G = { stand: { id: "fz-f6", fahrzeug: "bus 6" }, kopf: "x", zeilen: [] }, W = { personen: ["Max Muster"], baustellen: ["Musterstadt Gbf"], kunden: ["Kunde Eins"] };
const id = (s, p) => (/^⇢(\S+)/.exec(freieFrage(s, W, p, true) || "") || [])[1] || null;
describe("das Fahrzeug von eben", () => {
  it("« der TÜV » ist nicht « er » ; ein genanntes Fahrzeug und eine Frage nach allen gehen vor", () => {
    for (const s of ["Bei welchen Fahrzeugen läuft der TÜV bis Ende Februar ab", "bus 5 wann kommt der endlich ausser werkstatt", "Wann läuft der TÜV ab"]) expect(nachfrageLesen(s, G), s).toBeNull();
  });
  it("« Wann muss er zum TÜV? » meint weiter den Bus", () => { expect(nachfrageLesen("Wann muss er zum TÜV", G).satz).toContain("Bus 6"); expect(nachfrageLesen("wann kommt der aus der werkstatt", G).satz).toContain("Bus 6"); });
});
import { zweiFragen } from "../../lib/assistent/zweiFragen1225.js";
it("« Welche Rolle und welche Rechte hat … » ist eine Frage", () => { expect(zweiFragen("Welche Rolle und welche Rechte hat das Konto von Max Muster?")).toBeNull(); expect(zweiFragen("Wer arbeitet morgen und welche Autos sind frei?")).toHaveLength(2); });
describe("der richtige Leser", () => {
  it.each([["Welches Haus ist am teuersten?", "unterkunft", "unt-f10"], ["Wie viele LN sind ungeprüft im Speicher?", "master", "ln-f7"], ["Wer hat den LN noch nicht abgegeben?", "teamleiter", "ln-f1"], ["Welche PSA-Bestellung ist offen?", "verwaltung", "pers-f7"], ["Welche Abwesenheit ist unbezahlt?", "lohn", "pers-f20"],
    ["Reicht das Material für nächste Woche?", "material", "mat-f3"], ["Was muss ich heute entscheiden?", "chefin", "koo-f4"], ["Wie viele Einsätze haben wir heute?", "einsatzleiter", "plan-f13"], ["mahnung raus an kunde eins wann war das letzte mal", "lnb", "wi-f30"]])("%s", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("eine Frage ist kein Auftrag", () => { for (const s of ["stunden musterstadt sind wir da noch im soll", "nummer von der letzten rechnung die raus ist"]) { expect(istFreieFrage(s), s).toBe(true); expect(istAenderungsauftrag(s), s).toBe(false); } expect(istAenderungsauftrag("Setz die Soll-Stunden auf 1200")).toBe(true); });
  it("« nächste Woche krank » rechnet nicht diese Woche", () => { expect(andereWoche("enno Was wäre, wenn Enno nächste Woche krank ist?")).toBe(true); });
});
describe("das Wort der Person führt zur bekannten Frage (S1, 25.12.)", () => {
  it.each([["Wie hoch ist die Bedarfsdeckung?", "chefin", "plan-f26"], ["Wie viele Warnungen gibt es?", "einsatzleiter", "plan-f31"], ["Was kann den Plan noch scheitern lassen?", "chefin", "plan-f31"], ["Welche Sofortmaßnahmen laufen?", "qm", "qm-f12"],
    ["Wie viel ist abgerufen?", "projektmanager", "pro-f3"], ["Wie hoch ist der Grundlohn von Max Muster?", "lohn", "lohn-f30"], ["Wie heißt die E-Mail von Max Muster?", "master", "pers-f11"], ["Wer hat sich nicht verfügbar gemeldet?", "verwaltung", "plan-f8"],
    ["Wie viele aktive Mitarbeiter hatten wir im Dezember?", "statistiker", "plan-f1"], ["Ist der Nachtzuschlag auf der Rechnung mit drauf?", "lnb", "koo-f7"]])("%s (%s)", (s, p, soll) => { expect(id(s, p)).toBe(soll); });
  it("ein Auftrag bleibt ein Auftrag", () => { for (const s of ["Trag Max Muster für morgen als nicht verfügbar ein", "Schick Max Muster eine Mail"]) expect(istFreieFrage(s), s).toBe(false); });
});
import { notfallStufe } from "../../modules/assistent/notfall1225.js"; import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js";
describe("in der App gemessen, 25.12. früh", () => {
  it("« zehn Stunden » ist kein Zeh", () => { expect(notfallStufe("Ich überlege gerade, ob Max und Eva diese Woche schon über die zehn Stunden am Tag gekommen sind")).toBe(0); expect(notfallStufe("Max hat sich den Zeh gebrochen")).toBe(2); expect(notfallStufe("mir ist was auf die Zehen gefallen")).toBe(2); });
  it("« ab Montag … im Kopf » und « Ausfälle » sind kein Unfall", () => {
    for (const s of ["gib Max ein Bett in Haus Muster ab Montag, er steht hier mit Koffer im Kopf", "Was ist heute, Donnerstag, 24.12.2026, wichtig? Übersicht der dringenden Punkte (Ausfälle, Lücken, Fristen, Freigaben).", "Welche Probleme gibt es für morgen, Freitag, 25.12.2026? Übersicht zu Lücken, Doppelbelegungen und Ausfällen."]) expect(notfallStufe(s), s).toBe(0);
    for (const s of ["finger ab bei der säge", "mein finger ist ab", "Max ist vom Gerüst gefallen, die Schicht muss ausfallen", "ausgerutscht und kopf auf"]) expect(notfallStufe(s), s).toBeGreaterThan(0);
  });
  it("Kunde und Risiko", () => { expect(id("Für welchen Kunden arbeiten wir morgen?", "chefin")).not.toBe("plan-f44"); expect(id("Welche Baustellen haben ein Risiko?", "chefin")).toBe("plan-f31"); });
  it("ein Nachsatz, eine Bemerkung und zwei Namen sind keine zweite Bitte", () => {
    const welt = { data: { stammdaten: { mitarbeiter: [{ id: "a", name: "Enno Sandmark" }, { id: "b", name: "Cleo Musterfeld" }] }, weeks: [{ monday: "2026-12-27T23:00:00Z", blocks: [{ titles: ["Testdorf BÜ"], days: [], pers: [] }] }] } }, o = { welt, jetzt: new Date("2026-12-25T06:00:00Z"), kontext: { drole: "chefin" }, ordre: () => true, kennt: () => true };
    for (const s of ["pack enno und cleo dienstag nach beispielhausen, früh", "sollstunden übung zwei hoch auf 1200 und schreib dazu mit kunde abgesprochen", "Wann war die letzte Kontrolle auf Übungstal Tunnel und wie ist sie ausgegangen?", "gibts zum lieferanten von de warnleuchten schon reklamationen und wie viele", "Welcher Kunde hat die höchste Summe offener Rechnungen, und wie hoch ist sie?", "wat für LNs hammer der InfraGo letzte Woche jeschickt, un sind die all zurückjekommen", "hat sich heut schon wer krank gemeldet und is das im plan raus", "bagger, der gemietete, auf welches projekt läuft der und was kostet der am tag"]) expect(zweiBitten(s, o), s).toBeNull();
    expect(zweiBitten("trag enno krank ein und cleo soll am montag nach testdorf", o)).toHaveLength(2);
  });
});
import { datumZahlen, tagLesen } from "../../modules/assistent/handelnBueroHilfe.js";
it("« Silvester » ist ein Tag, « Silvesterparty » und der Text nach dem Doppelpunkt nicht", () => {
  expect(datumZahlen("Stell die Abfahrten in Testdorf auf 20:30 Uhr, Silvester")).toMatch(/31\.12\.$/u); expect(tagLesen("31.12.", new Date("2026-12-25T06:00:00Z"))).toBe("2026-12-31");
  for (const s of ["Räum nach der Silvesterparty auf", "Schick Max Muster eine Nachricht: Komm Silvester um 6"]) expect(datumZahlen(s)).toBe(s);
});
import { geglaettet } from "../../lib/assistent/freieSaetze1225.js";
it("das Jahr am Ende einer Zeitspanne gilt für beide Tage", () => {
  expect(geglaettet("Kosten vom 01.01. bis 24.12.2026")).toContain("01.01.2026 bis 24.12.2026"); expect(geglaettet("Kosten vom 20.12. bis 05.01.2027")).toContain("20.12.2026 bis 05.01.2027"); expect(geglaettet("vom 01.11. bis 30.11.")).toContain("01.11. bis 30.11.");
  expect(id("Wie viele Stunden sind noch geplant?", "statistiker")).toBe("wi-f35"); expect(id("Wie viele Stunden sind morgen noch geplant?", "statistiker")).toBeNull();
});
