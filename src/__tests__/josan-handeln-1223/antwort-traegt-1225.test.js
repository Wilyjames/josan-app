// Z0 · 25.12.2026 : l'examen de 573 phrases, 161 réponses à côté. Une réponse qui ne porte pas le jour, la personne, le lieu, la voiture ou le sujet le dit d'abord ; une bonne réponse reste telle quelle (même objet).
import { it, expect, vi } from "vitest"; vi.mock("../../supabase.js", () => ({ supabase: {} }));
const { antwortLuecke, antwortGewacht, fadenGewacht } = await import("../../modules/assistent/voll1224/antwortTraegt1225.js");
const L = ["Enno Sandmark", "Kira Vorlage", "Joris Fernbach", "Oda Skizze", "Elif Übungsberg"].map((name, i) => ({ id: `m${i}`, name })), weeks = [{ monday: "2026-12-21", blocks: ["Musterstadt Gbf", "Modellingen Hbf", "Testdorf BÜ"].map((t) => ({ titles: [t] })) }];
const o = { welt: { data: { stammdaten: { mitarbeiter: L }, weeks } }, jetzt: new Date("2026-12-24T22:30:00+01:00"), kontext: { drole: "einsatzleiter" } }, l = (q, a, m = {}) => antwortLuecke(q, a, { ...o, ...m });
it.each([
  ["Reichen die Leute am Samstag in Modellingen", "Am Donnerstag, 24. Dezember sind 11 Personen eingeplant. Modellingen Hbf: 2.", "Samstag"],
  ["der kunde zahlt in testdorf am montag nur noch einen si", "6 Kunden sind in den Stammdaten. InfraGo, Fwd.", "Testdorf BÜ"],
  ["adresse baustelle testdorf", "Morgen ist deine Baustelle Musterstadt Gbf.", "Testdorf BÜ"],
  ["Bus 5 schon fertig oder steht der noch in der Werkstatt", "XX-UE 102 (Kombi 3) ist nicht in der Werkstatt.", "Bus 5"],
  ["lohnkosten dezember ungefähr", "3 Rechnungen sind noch nicht bezahlt.", "Lohnkosten"],
  ["hat Joris das hochgeladen", "Vier Leistungsnachweise fehlen.", "Joris"],
  ["bis wann vertrag von elif", "Elif Übungsberg: kein Dokument abgelaufen.", "Vertrag"],
])("%s", (q, a, wort) => expect(l(q, a).was).toContain(wort));
it.each([
  ["Reichen die Leute am Samstag in Modellingen", "Samstag, 26.12.2026 auf Modellingen Hbf: Alle geplanten Posten sind besetzt."],
  ["wer arbeitet am 1. januar", "Am Freitag, 1. Januar sind 8 Personen eingeplant."],
  ["was ist am mittwoch los", "KW 53 (28.12.2026 bis 03.01.2027): 40 Schichten."],
  ["wo ist kira am montag", "Kira ist am 28.12.2026 in Musterstadt."],
  ["hat einer im Februar Urlaub", "Februar 2027: Niemand ist abwesend gemeldet."],
  ["was verdient Enno", "„Löhne“ gehört nicht zu deinem Bereich. Soll ich fragen?"],
  ["is pause heid scho abzogn oda ned", "Ja, heute zieht die App 30 Minuten Pause ab."],
  ["Guten Morgen, wer ist am Montag frei?", "Montag, 28.12.2026: 12 Personen sind frei."],
  ["soll und ist bei projekt modellingen", "Projekt Übung Drei liegt über dem Soll: 1.755 von 1.400 Std."],
  ["Welche Baustellen starten in der ersten Januarwoche?", "Kein Projekt beginnt ab heute."],
  ["enno montag dienstag mittwoch musterstadt", "Enno Sandmark ist am 28.12.2026 schon eingeplant. Soll Enno Sandmark von dort weg?"],
  ["Umsatz Dezember, bis heute", "Dezember 2026: Umsatz 3,00 €."],
])("bleibt : %s", (q, a) => expect(l(q, a)).toBe(null));
it("eine Mitteilung bekommt keine Auskunft ohne ein Wort dazu, und einen Weg", () => {
  const f = { sprache: "de", art: "antwort", saetze: [{ text: "Haus Übungsblick: 4 Betten.", kopf: true }], quelle: "x" }, n = antwortGewacht(f, "haus übungsblick hat jetzt fünf betten", o);
  expect(n.saetze[0].text).toMatch(/noch nichts geändert/u); expect(n.saetze[1].text).toBe("Haus Übungsblick: 4 Betten."); expect(n.quelle).toBe("x"); expect(n.vorschlaege[0].text).toBe("Als Aufgabe an Unterkunftsabteilung"); expect(antwortGewacht(n, "haus übungsblick hat jetzt fünf betten", o)).toBe(n);
});
it("der Faden : dieselbe Liste, wenn alles passt ; Karten, Wartendes und Rückfragen bleiben", () => {
  const F = (text, m = {}) => ({ sprache: "de", saetze: [{ text, kopf: true }], ...m }), gut = [{ id: "a", text: "wer arbeitet montag", f: F("Montag: 11 Personen.") }, { id: "b", text: "enno am samstag", f: F("Ich schaue in den Zwilling …") }, { id: "c", text: "enno am samstag", befehl: {}, f: F("x") }, { id: "d", text: "kira am samstag", f: F("Was soll ich schreiben?", { weiter: "Schick …: " }) }];
  expect(fadenGewacht(gut, o)).toBe(gut); const n = fadenGewacht([...gut, { id: "e", text: "ist kira am samstag da", f: F("11 Personen sind heute eingeplant.") }], () => o); expect(n[0]).toBe(gut[0]); expect(n[4].f.saetze[0].text).toBe("Diese Antwort sagt nichts zu „Samstag“ und „Kira“.");
});
