// WILY (A5, 25.12.2026) : die Aufträge von jedem Tag werden der Satz, den eine Karte liest. Erfundene Namen, Orte und Beträge.
import { describe, it, expect } from "vitest";
import { kurzAuftrag } from "../../modules/assistent/kurzAuftrag1225.js"; import { istFreieFrage } from "../../lib/assistent/freieSaetze1225.js"; import { UMZUG_GESTEN } from "../../modules/assistent/voll1224/umzug1225.js"; import { PAPIER_GESTEN } from "../../modules/assistent/voll1224/personalPapier.js"; import { ausNebensatz } from "../../modules/assistent/ausNebensatz1225.js";

const NAMEN = ["Sverre Morgental", "Joris Fernbach", "Enno Sandmark", "Alba Testmann", "Cleo Musterfeld", "Linus Tannreich"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name })), t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = { tag: "28.12-03.01.27", monday: "2026-12-28", blocks: ["Testdorf BÜ", "Musterstadt Gbf"].map((o) => ({ titles: t7(() => o), days: t7(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) };
const U = ["Haus Übungsblick", "Pension Probe"].map((name, i) => ({ id: `u${i}`, name })), WELT = { wissen: { r_unterkuenfte: U }, file: { unterkuenfte: U }, unterkuenfte: U, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [WOCHE], unterkuenfte: U } };
const lies = (drole, q) => kurzAuftrag(q, { welt: WELT, kontext: { drole, person: { name: "Vera Büro" } }, jetzt: new Date("2026-12-25T09:00:00Z") });

describe("Aufträge von jedem Tag", () => {
  it.each([
    ["unterkunft", "ich brauch ein doppelzimmer vom 28. bis 31. für alba und cleo", "Buche eine Unterkunft für Alba Testmann und Cleo Musterfeld vom 28.12.2026 bis 31.12.2026"],
    ["unterkunft", "verlänger alba bis 10. januar im haus übungsblick", "Verlängere die Unterkunft Haus Übungsblick von Alba Testmann bis 10.01.2027"],
    ["unterkunft", "trag für haus übungsblick 500 euro kaution ein", null],   // A4 25.12 : keine Notiz mehr, die Karte « Kaution eintragen » bucht sie (haus-a4c.js)
    ["unterkunft", "das haus übungsblick hat jetzt 8 betten", "Setz die Betten im Haus Übungsblick auf 8"],
    ["unterkunft", "im haus übungsblick ist die heizung kaputt", "Melde für das Haus Übungsblick: Die Heizung ist kaputt"],
    ["fahrgemeinschaft", "morgen fährt alba statt joris nach musterstadt", "Mach Alba Testmann morgen zum Fahrer nach Musterstadt Gbf statt Joris Fernbach"],
    ["fahrgemeinschaft", "schreib allen fahrern dass es morgen glatt wird", "An alle Fahrer: Es wird morgen glatt"],
    ["fahrgemeinschaft", "treffpunkt morgen nach testdorf ist der parkplatz am rewe", "Ändere den Treffpunkt der Fahrt nach Testdorf BÜ morgen: Parkplatz am rewe"],
    ["lohn", "gib den lohn für dezember frei", "Gib alle Löhne im Dezember frei"],
    ["lohn", "die pause von sverre am dienstag auf 45 minuten", "Ändere die Pause von Sverre Morgental am 22.12.2026: 45 Minuten"],
    ["verwaltung", "der ausweis von enno gilt jetzt bis 12. märz 2030", "Trag bei Enno Sandmark den Nachweis Ausweis ein, gültig bis 12.03.2030"],
    ["chefin", "mach joris zum teamleiter", "Gib Joris Fernbach die Rolle Teamleiter"],
    ["chefin", "wir stellen zwei neue leute ein, sag der verwaltung bescheid", "Frag die Verwaltung: Bitte beachtet: Wir stellen zwei neue Leute ein"],
    ["unterkunft", "schreib dem vermieter von pension probe dass wir zwei nächte länger bleiben", "Weise der Unterkunftsabteilung eine Aufgabe zu: Vermieter von Pension Probe Bescheid geben: Wir bleiben zwei nächte länger"],
    ["fahrgemeinschaft", "treffpunkt morgen für alle ist der bahnhof", "Ändere den Treffpunkt für alle ab morgen: Bahnhof"],
    ["fahrgemeinschaft", "sag den mitfahrern von linus er kommt später", "Informiere die Besatzung von Linus Tannreich heute: Linus Tannreich kommt später"],
    ["verwaltung", "sverre war gestern krank", "Trag Sverre Morgental krank ein vom 24.12.2026 bis 24.12.2026"],
    ["verwaltung", "gib cleo am 2. januar frei", "Trag für Cleo Musterfeld Urlaub ein vom 02.01.2027 bis 02.01.2027"],
    ["einsatzleiter", "nimm alle aus testdorf raus am montag", "Sag Testdorf BÜ am Montag ab"],
    ["einsatzleiter", "gib den plan für nächste woche frei", "Schick den Plan für nächste Woche an alle"],
    ["projektmanager", "setz das budget von projekt übung eins auf 50000", "Setz das Budget vom Projekt Übung Eins auf 50.000 Euro"],
    ["material", "joris hat 2 leuchten bekommen", "Gib 2 Leuchten an Joris Fernbach aus"],
  ])("%s · %s", (d, q, soll) => expect(lies(d, q)).toBe(soll));
  it("eine Kündigung in der Zukunft entfernt niemanden", () => expect(lies("verwaltung", "kündige linus zum 31. januar")).toBe("Weise der Verwaltung eine Aufgabe zu: Kündigung von Linus Tannreich zum 31.01.2027 vorbereiten, bis 31.01.2027"));
  it("ein Abzug wird nie ein Stundensatz, ein Arbeitsvertrag nie ein Mietvertrag", () => {
    expect(lies("lohn", "zieh dem linus 50 euro ab für den verlorenen schlüssel")).toMatch(/^Weise der Lohnbuchhaltung eine Aufgabe zu: Abzug von 50 Euro bei Linus Tannreich prüfen/);
    expect(lies("verwaltung", "verlänger den vertrag von joris bis 31. juli")).toMatch(/^Weise der Verwaltung eine Aufgabe zu: Arbeitsvertrag von Joris Fernbach verlängern, neues Ende 31\.07\.2027, bis 01\.01\.2027/);
  });
  it("eine Frage bleibt eine Frage", () => { for (const q of ["Ist die Heizung im Haus Übungsblick kaputt?", "Bis wann gilt der Ausweis von Enno?", "Wer fährt morgen nach Musterstadt?"]) expect(lies("chefin", q)).toBe(null); });
  it("ein Befehl am Anfang ist keine Frage, auch wenn alle Wörter einer Frage darin stehen", () => { for (const q of ["Ändere die Telefonnummer von Alba Testmann auf 0170 1234567", "Ändere die Adresse von Alba Testmann: Musterweg 5, 12345 Musterstadt"]) expect(istFreieFrage(q), q).toBe(false); });
  it("klein getippt : das Verb steht an seinem Platz", () => { expect(ausNebensatz("dass der lohn morgen kommt")).toBe("der Lohn kommt morgen"); expect(ausNebensatz("dass sein Lohn freigegeben ist")).toBe("dein Lohn ist freigegeben"); });
  it("Umzug ohne Haus, Abrechnungen an alle, Nachweis ohne Datum : die richtige Karte fragt nach", () => {
    expect(lies("unterkunft", "alba und enno ziehen um")).toBe("Zieh Alba Testmann und Enno Sandmark um"); expect(lies("unterkunft", "wer zieht um")).toBe(null);
    const umzug = UMZUG_GESTEN[0], nimmt = (s) => umzug.re.test(s) && umzug.passt(s); expect(nimmt("Zieh Alba Testmann und Enno Sandmark um")).toBe(true); expect(nimmt("Zieh Alba Testmann in Bett 2 um")).toBe(false);
    expect(lies("lohn", "schick die abrechnungen für november raus")).toBe("Schick allen die Lohnabrechnungen für November"); expect(lies("lohn", "schick die rechnungen raus") || "").not.toMatch(/Lohnabrechnung/);
    expect(lies("verwaltung", "schick die abrechnungen raus")).toMatch(/^Weise der Lohnbuchhaltung eine Aufgabe zu: Lohnabrechnungen an alle schicken/);
    expect(PAPIER_GESTEN.find((g) => g.id === "nachweis_eintragen").re.test("Trag bei Alba Testmann den Nachweis Erste Hilfe ein")).toBe(true);
  });
});
