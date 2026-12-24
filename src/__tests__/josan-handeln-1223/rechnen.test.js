// JOSAN HANDELN 12c (24.12.2026) — les ordres qui calculent répondent ; rien ne s'écrit, rien n'attend un « Ja ». Chiffres inventés.
import { it, expect, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js"; import { ENTSCHEIDUNG_PARAMETER_STANDARD } from "../../modules/unterkunft/entscheidung.js"; import { SMART_KATALOG } from "../../lib/smart/katalog.js";
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const JETZT = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } };
const karte = async (s, lesen = {}, drole = "master") => { const kontext = { drole, person: { name: "Eva Test" } }; const b = bueroBefehl(s, { welt, kontext, jetzt: JETZT }); return b && bueroLesen(b, { welt, kontext, jetzt: JETZT, lesen }); };
const REGELN = { ...ENTSCHEIDUNG_PARAMETER_STANDARD, fahrtRegel: "km_satz", kmSatzEuro: 0.3, weitereFahrtkostenEuro: 0 }; const t = (b) => b.antwort.saetze.map((x) => x.text).join(" "); const mitR = { fahrtRegeln: async () => REGELN };
it("Fahrt gegen Unterkunft : ce qui manque se demande ; puis la différence, avec l'aller et le retour", async () => {
  for (const id of ["unt-a3", "wi-a3"]) { const b = await karte(SMART_KATALOG.find((e) => e.id === id).satz, mitR); expect(b.buero.id).toBe("fahrtunterkunft"); expect(b.pruefungen.at(-1).text).toContain("Wie viele Leute"); expect(b.antwort).toBe(undefined); }
  const b = await karte("Vergleiche Fahrt gegen Unterkunft: 4 Leute, 180 km, 5 Tage, 55 Euro pro Nacht", mitR); expect(t(b)).toContain("Mit Unterkunft sind es 848,00 € weniger"); expect(t(b)).toContain("16 Übernachtungen"); expect(b.pruefungen).toEqual([]); expect(b.blockiert).toBe(true);
  expect(t(await karte("Vergleiche Fahrt gegen Unterkunft: 4 Leute, 30 km, 5 Tage, 55 Euro pro Nacht", mitR))).toContain("Mit Fahrt sind es"); expect((await karte("Vergleiche Fahrt gegen Unterkunft: 4 Leute, 30 km, 5 Tage, 55 Euro", { fahrtRegeln: async () => null })).pruefungen.at(-1).text).toContain("nicht gelesen");
  expect((await karte("Vergleiche Fahrt gegen Unterkunft: 4 Leute, 30 km, 5 Tage, 55 Euro", mitR, "fuhrpark")).pruefungen.at(-1).text).toContain("nicht zu deinem Bereich");
});
it("Abschluss : le mois, les personnes, les points ouverts ; sans le droit, pas de montant", async () => {
  const D = { darf: true, jePerson: true, monat: "2026-11", abschluss: {}, res: { rows: [{}, {}], summe: { brutto: 1000 } }, pruefung: { punkte: [{ id: "ist", label: "Ist-Zeiten entschieden", offen: 2 }] } }; const s = SMART_KATALOG.find((e) => e.id === "lohn-a3").satz;
  const b = await karte(s, { lohnMonat: async () => D }); expect(t(b)).toContain("November 2026, jetzt abgeschlossen: 2 Personen, 1.000,00 € brutto"); expect(t(b)).toContain("Ungeklärt blieben"); expect(b.antwort.vorschlaege[0].text).toBe("Fordere die fehlenden Ist-Zeiten an");
  expect(t(await karte(s, { lohnMonat: async () => ({ ...D, jePerson: false }) }))).not.toContain("€"); expect((await karte(s, { lohnMonat: async () => ({ ...D, res: null }) })).pruefungen.at(-1).text).toContain("nicht ganz gelesen");
});
it("une question ne devient pas un calcul", () => { for (const s of ["Was kostet die Unterkunft?", "Wer prüft die Machbarkeit?", "Bereite den Abschluss des Monats vor.", "Wie weit ist die Fahrt zur Unterkunft?"]) { const b = bueroBefehl(s, { welt, kontext: { drole: "master", person: { name: "E" } }, jetzt: JETZT }); expect(["machbar", "fahrtunterkunft", "abschlusssim"]).not.toContain(b && b.buero && b.buero.id); } });
it("« Plane … mit einer SA und zwei SI » sans nom va au Planungsassistent ; avec un nom, c'est l'ordre « Im Plan schreiben » d'hier", () => {
  const w = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Enno Sandmark" }] }, weeks: [] } }, k = { drole: "master", person: { name: "E" } };
  const b = bueroBefehl("Plane Testdorf BÜ vom 28.12. bis 30.12. von 7 bis 15 Uhr mit einer SA und zwei SI", { welt: w, kontext: k, jetzt: JETZT });
  expect(b.titel).toBe("Im Plan ausführen"); expect(b.auftrag.schritte[0].args.ja).toBe(true); expect(b.entwurf.zeilen[0]).toEqual(["Was", "Baustelle planen"]);
  expect(bueroBefehl("Plane Enno Sandmark am 28.12. als SI in Testdorf BÜ ein", { welt: w, kontext: k, jetzt: JETZT })).toBe(null);
  expect(bueroBefehl("Plane Testdorf BÜ am Montag", { welt: w, kontext: k, jetzt: JETZT })).toBe(null);
});
it("le Planungsassistent reçoit des jours : les dates de la semaine ouverte deviennent Montag, Dienstag … ; les autres restent", async () => {
  const { planSatzFuer } = await import("../../modules/assistent/handelnBuero.js"); const w = { tag: "28.12-03.01.27", monday: "2026-12-27T23:00:00.000Z" };
  expect(planSatzFuer("Plane Testdorf BÜ vom 28.12. bis 30.12. von 7 bis 15 Uhr mit einer SA und zwei SI", w)).toBe("Plane Testdorf BÜ Montag bis Mittwoch von 7 bis 15 Uhr mit einer SA und zwei SI");
  expect(planSatzFuer("Kopiere Hanau Montag, den 28.12. auf Samstag, den 02.01.", w)).toBe("Kopiere Hanau Montag auf Samstag"); expect(planSatzFuer("Such einen Ersatz für Max Muster am 28.12.2026", w)).toBe("Such einen Ersatz für Max Muster am Montag");
  expect(planSatzFuer("Such einen Ersatz für Max Muster am 12.01.", w)).toBe("Such einen Ersatz für Max Muster am 12.01."); expect(planSatzFuer("Kopiere die Woche 53 auf die Woche 1", w)).toBe("Kopiere die Woche 53 auf die Woche 1"); expect(planSatzFuer("x 28.12.", null)).toBe("x 28.12.");
  const b = bueroBefehl("Plane Testdorf BÜ vom 28.12. bis 30.12. von 7 bis 15 Uhr mit einer SA und zwei SI", { welt: { data: { stammdaten: { mitarbeiter: [] }, weeks: [w] } }, kontext: { drole: "master", person: { name: "E" } }, jetzt: JETZT });
  expect(b.auftrag.schritte[0].args).toEqual({ satz: "Plane Testdorf BÜ Montag bis Mittwoch von 7 bis 15 Uhr mit einer SA und zwei SI", weekTag: "28.12-03.01.27", ja: true }); expect(b.entwurf.zeilen[1][1]).toContain("28.12.");
});
