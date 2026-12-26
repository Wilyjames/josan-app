// S2 26.12.2026 — die Fallen von MA-3 (153 Artikel, 30 Fürwörter) hinter vier Antworten : ein Artikel bleibt Artikel, der Tag von eben hängt an keiner ganzen Frage, ein Fürwort bekommt sein Ding. Alles erfunden.
import { describe, expect, it } from "vitest"; import { gespraech } from "../../modules/assistent/gespraech1226.js";
const P = ["Alba Testmann", "Enno Sandmark", "Ida Fantasius", "Jaro Erfunden", "Linus Tannreich"], woerter = { personen: P, baustellen: ["Musterstadt Gbf", "Testdorf BÜ", "Übungstal Tunnel"], haeuser: ["Pension Probe"], projekte: ["Übung Eins", "Übung Zwei"] }, welt = { ma: { stamm: P.map((name) => ({ name })), weeks: [] } }, jetzt = new Date("2026-12-26T09:00:00Z");
const A = (text, kopf, z = [], st = {}) => ({ id: "a", text, e: { frageStand: { id: "x-f1", ...st } }, f: { art: "antwort", saetze: [{ text: kopf, kopf: true }, ...z.map((t) => ({ text: t }))], gesten: [] } });
const VOR = { bus: A("Welches Auto steht in der Werkstatt?", "XX-UE 104 (Bus 5 (Übung)) steht in der Werkstatt."), alba: A("Wo ist Alba am Montag?", "Montag, 28.12.2026: Alba Testmann, Musterstadt Gbf, 07:00–15:00."), ort: A("Wer ist in Testdorf?", "Montag, 28.12.2026 auf Testdorf BÜ: 1 Person.", ["Linus Tannreich"], { baustelle: "Testdorf BÜ" }), proj: A("Wie weit ist Projekt Übung Eins?", "Projekt Übung Eins läuft bis 24.02.2027.", [], { projekt: "Übung Eins" }) };
const satz = (v, q) => (gespraech(q, { faden: [v], welt, kontext: { drole: "chefin" }, jetzt, woerter, kennt: () => true }) || {}).satz || null, rein = (s) => s.toLowerCase().replace(/[?.!]/gu, "").trim();
const ARTIKEL = `
wer hat den schlüssel für den container
wer hat den längsten einsatz diese woche
wer hat den letzten tankbeleg abgegeben
wer hat den führerschein verlängert
wer macht den nachtdienst
wer macht den plan für januar
wer bekommt den neuen transporter
wer braucht den gabelstaplerschein
wer bringt den absperrzaun mit
wer hat den vertrag unterschrieben
wer hat den wenigsten resturlaub
wer fährt den weitesten weg
wer leitet den einsatz am montag
wer hat den auftrag angenommen
wer zahlt den schaden
wer kennt den kunden persönlich
wann kommt der prüfer
wann kommt der bericht von gestern
wann läuft der vertrag aus
wann endet der auftrag
wann war der letzte unfall
wann ist der nächste lehrgang
wann fängt der januarplan an
wann wird der lohn überwiesen
wo steht der container
wo ist der erste hilfe kasten
wo liegt der plan für morgen
wo bleibt der leistungsnachweis
wo hängt der dienstplan
wie hoch ist der verbrauch diesen monat
wie lange dauert der einsatz noch
wie teuer war der letzte monat
ist der monat schon abgeschlossen
ist der auftrag bestätigt
ist der wochenplan gesendet
ist der tankstand gelesen
ist der kunde informiert
ist der bericht vollständig
war der kunde zufrieden
hat der kunde bezahlt
hat der kunde die rechnung bekommen
hat der monteur zugesagt
hat der letzte lehrgang stattgefunden
muss der bericht heute raus
kann der auftrag verschoben werden
darf der neue kollege allein arbeiten
wer hat die meisten überstunden
wer hat die rechnung geschrieben
wer hat die meiste zeit im gleis verbracht
wer hat die nachtschicht am freitag
wer hat die warnwesten bestellt
wer hat die wenigsten stunden
wer hat die absperrung aufgebaut
wer prüft die nachweise
wer übernimmt die frühschicht
wer macht die abrechnung im januar
wer schreibt die rechnungen
wer hat die prüfung bestanden
wer kontrolliert die fahrtenbücher
wer führt die liste der geräte
wer bezahlt die unterkunft
wer hat die gruppe angelegt
wann ist die nächste prüfung
wann kommt die lieferung
wann endet die probezeit von linus
wann läuft die versicherung ab
wann war die letzte unterweisung
wann beginnt die sperrpause
wann ist die rechnung fällig
wo ist die nächste tankstelle
wo steht die liste mit den fristen
wo findet die schulung statt
wo liegt die unterkunft
wie weit ist die planung für kw 2
wie hoch ist die miete
wie viele leute braucht die baustelle
ist die woche schon gesendet
ist die rechnung raus
ist die schicht am freitag besetzt
ist die strecke gesperrt
ist die unterkunft gebucht
ist die krankmeldung da
sind die nachweise vollständig
sind die stunden freigegeben
sind die fahrzeuge alle geprüft
sind die neuen kollegen eingeplant
sind die löhne schon bezahlt
haben die kollegen alle bestätigt
haben die leute ihre scheine
hat die bahn geantwortet
hat die werkstatt angerufen
hat die verwaltung den antrag gesehen
müssen die nachweise heute raus
können die leute früher anfangen
was kostet die unterkunft pro nacht
was kostet die woche insgesamt
was sagt die planung für silvester
was macht die disposition gerade
welche schichten sind die teuersten
wer hat das protokoll geschrieben
wer hat das letzte wort bei freigaben
wer hat das werkzeug zurückgebracht
wer hat das meiste material verbraucht
wer hat das lager aufgeräumt
wer bestellt das material
wer bucht das hotel
wer plant das wochenende
wer kennt das kennwort fürs tablet
wer macht das angebot für den neuen kunden
wer hat das kleinste auto
wann ist das jahr abgeschlossen
wann endet das projekt am tunnel
wann öffnet das lager
wann kommt das geld
wann startet das neue projekt
wo steht das ersatzfahrzeug
wo ist das lager
wo liegt das funkgerät
wie läuft das geschäft diesen monat
wie hoch war das ergebnis im november
wie voll ist das lager
ist das lager offen
ist das projekt im plan
ist das wochenende besetzt
ist das angebot verschickt
ist das material bestellt
ist das jahr gut gelaufen
hat das projekt noch budget
hat das büro geantwortet
wie viel hat das letzte projekt gebracht
was kostet das ganze projekt
wem gehört das lager
wem gehört der anhänger
wem gehört die warnweste
wem haben wir den auftrag gegeben
wem wurde der urlaub abgelehnt
wer hilft dem neuen kollegen
wer antwortet dem kunden
wer ist dem projekt zugeteilt
wer sagt dem fahrer bescheid
was schulden wir dem vermieter
wie geht es dem verletzten
steht dem team ein zweites auto zu
fehlt dem plan noch jemand
haben wir dem kunden den bericht geschickt
wurde dem antrag zugestimmt
an welchem tag war der höchste verbrauch
in welcher woche war die größte lücke
seit wann läuft das verfahren
bis wann muss der antrag da sein
bei wem liegt der vorgang
mit wem fährt der praktikant
von wem ist die beschwerde
`.trim().split("\n"), FUERWORT = `
bus|wer fährt den morgen
bus|wo steht der
bus|hat der noch tüv
bus|wann wurde der zuletzt getankt
bus|was kostet der im monat
bus|seit wann ist der da
bus|wie lange bleibt der dort
bus|ist der morgen wieder da
bus|wem gehört der
bus|kann ich den am montag haben
bus|wer hatte den davor
bus|wie viel verbraucht der
bus|ist der voll
bus|wann kommt der zurück
bus|braucht der ein öl
alba|wo ist die morgen
alba|arbeitet die am wochenende
alba|hat die einen führerschein
alba|wie lange ist die schon da
alba|mit wem fährt die
alba|wann hat die frei
alba|ist die am freitag eingeplant
alba|was verdient die
alba|kann die nachtschicht
alba|kommt die heute
alba|hat die schon bestätigt
alba|wo schläft die
alba|wann kommt die wieder
alba|wie viel urlaub hat die noch
alba|ist die krankgemeldet
`.trim().split("\n").map((z) => z.split("|"));
describe("Artikel oder Fürwort, hinter vier Antworten", () => {
  it("ein Artikel : der Satz bleibt, wie er gesagt ist", () => expect(ARTIKEL.flatMap((q) => Object.entries(VOR).map(([k, v]) => [k, q, satz(v, q)]).filter(([, , s]) => s && rein(s) !== rein(q)))).toEqual([]));
  it("ein Fürwort : das Auto oder der Mensch von eben", () => expect(FUERWORT.map(([k, q]) => [k, q, satz(VOR[k], q)]).filter(([k, , s]) => !s || !s.includes(k === "bus" ? "Bus 5" : "Alba"))).toEqual([]));
});
