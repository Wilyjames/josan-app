// JOSAN · DIE VERWALTUNG SPRICHT FREI (A6, 25.12.2026) : die Sätze aus passage3-train43. Dialekt lesen, Namen stehen lassen, den bekannten Auftrag finden, sonst ehrlich sagen, was nicht geht. Erfundene Namen.
import { describe, expect, it } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { hochdeutsch } from "../../lib/assistent/berlinisch1225.js"; import { nurAmSchirm, verwaltungSatz } from "../../modules/assistent/voll1224/verwaltungSaetze1225.js";
const MA = ["Joris Fernbach", "Dario Beispiel", "Cleo Musterfeld", "Elif Übungsberg", "Jette Jentzsch"].map((name, i) => ({ id: `m${i}`, name, tel: i === 1 ? "0151 234 5674" : "" })), WELT = { data: { stammdaten: { mitarbeiter: MA }, weeks: [{ blocks: [{ titles: ["Testdorf BÜ"] }] }] } }, JETZT = new Date("2026-12-24T09:00:00Z");
const v = (q, drole = "verwaltung") => verwaltungSatz(hochdeutsch(q, MA.map((m) => m.name)), { welt: WELT, kontext: { drole, person: { name: "Vera Büro" } }, jetzt: JETZT }), satz = (q) => (v(q) || {}).satz;

describe("Dialekt", () => {
  it("wird Hochdeutsch, der Sinn bleibt", () => {
    for (const [a, b] of [["joris wieda jesund ab montach", "joris wieder gesund ab montag"], ["hat jekündicht zum 31.1.", "hat gekündigt zum 31.1."], ["wat muss ick alles freijebn", "was muss ich alles freigeben"], ["Uff nächstn Donnerstach", "Auf nächsten Donnerstag"], ["leg det uff morjen", "leg das auf morgen"]]) expect(hochdeutsch(a), a).toBe(b);
  });
  it("Hochdeutsch und Namen bleiben, wie sie sind", () => {
    for (const s of ["Jede Woche kommt jemand jemals jetzt", "Das Projekt von Jens ist fertig", "Jessica jedoch nicht", "Wer arbeitet morgen?", "Krankmeldung von Cleo ab Montag", "Je Person drei Jacken", "Der Rang, das Dach, der Bach", "nach und nach", "Mach eine Liste", "wa nich"]) expect(hochdeutsch(s), s).toBe(s);
    expect(hochdeutsch("wat macht Jette Jentzsch", MA.map((m) => m.name))).toBe("was macht Jette Jentzsch");
  });
});
describe("freie Sätze", () => {
  it("werden der Auftrag oder die Frage, die Wily kennt", () => {
    for (const [a, b] of [["erinner cleo an ihrn sipo ausweis, zum drittn ma", "Schick Cleo Musterfeld eine Nachricht: Denk bitte an deinen SiPo-Ausweis."], ["mach termin beim betriebsarzt für dario, mitte januar, vormittachs am bestn", "Weise der Verwaltung eine Aufgabe zu: Termin beim Betriebsarzt für Dario Beispiel machen, mitte Januar vormittags, bis 15.01.2027"],
      ["Verlänger den Vertrag von Elif um ein Jahr, also bis Ende 2027", "Verlängere den Arbeitsvertrag von Elif Übungsberg bis 31.12.2027"], ["dem dario seine nummer hat sich jeändert, hinten jetz 47 statt 74", "Ändere die Telefonnummer von Dario Beispiel auf 01512345647"], ["joris kann ooch bahnüberjang jetz, schein is da, trag die 325 bei ihm ein", "Trag die Funktion 325 BÜP bei Joris Fernbach ein"],
      ["wat muss ick alles freijebn, zeig ma schnell", "Welche Anträge sind offen?"], ["Kann der Joris im Februar zwei Wochen Urlaub kriegen, oder sind da schon zu viele weg?", "Wer ist im Februar 2027 abwesend?"], ["warnleuchtn nachbestelln, zwanzich stück", "Bestell 20 Warnleuchten"], ["joris will wissn ob sein antrach durch is, antwort ihm ma ja un schönen jruß", "Schick Joris Fernbach eine Nachricht: Ja, dein Antrag ist durch. Schöne Grüße"]]) expect(satz(a), a).toBe(b);
  });
  it("die Akte öffnet ihren Schirm, nie das Telefon", () => { expect(v("ruf ma die akte von joris uff, seite mit de zeuchnisse")).toEqual({ oeffne: { view: "dokumente" } }); expect(v("Öffne die Akte von Joris")).toEqual({ oeffne: { view: "stamm" } }); expect(v("ruf joris an")).toBe(null); expect(v("Was fehlt in der Akte von Joris?")).toBe(null); });
  it("was die App nicht kann, wird gesagt ; nichts ist geändert", () => {
    for (const [a, b] of [["gib dario nen halbn tach frei am 30. ab mittach", "Halbe Urlaubstage kennt die App nicht"], ["druck mir die telefonliste als pdf", "macht die App nicht"], ["Schmeiß die alte Bewerbung von letztem Jahr raus", "Bewerbungen führt die App nicht"], ["unterweisung brandschutz für alle ansetzn, 11. januar acht uhr, büro", "nur für eine Person"], ["allet wat an anträgen von heute is uff morjen legn", "bleibt offen, bis jemand entscheidet"], ["joris vier stundn jutschreibn uffn azk", "noch nicht gutgeschrieben"]]) expect((v(a) || {}).kopf, a).toContain(b);
    expect(v("gib dario nen halbn tach frei am 30.").chips[0].frage).toBe("Trag für Dario Beispiel Urlaub am 30.12.2026 ein"); expect(v("Leg bitte eine neue Akte an für einen Neuen, der fängt am 4. Januar an").frage).toContain("Eintritt 04.01.2027");
  });
  it("andere Profile und fertige Aufträge bleiben unberührt", () => { expect(v("mach termin beim betriebsarzt für dario, mitte januar", "fuhrpark")).toBe(null); for (const s of ["Verlängere den Vertrag von Pension Linde bis 31.03.2027", "Erinnere mich morgen um 8 Uhr: Akte", "Genehmige den Urlaub von Joris", "Wer arbeitet morgen?", "Bestell 20 Warnleuchten"]) expect(v(s), s).toBe(null); });
});
describe("nur am Schirm : Lohn und Gesundheit", () => {
  const n = (q, drole) => nurAmSchirm(q, { kontext: { drole } });
  it("Pfändung : der Schirm, kein Name ; ohne den Schalter bleibt die alte Antwort", () => { const q = "Setz die Pfändung von Joris Fernbach für Januar auf 200 €"; schalterLeserSetzen(() => ({})); expect(n(q, "lohn")).toBe(null); schalterLeserSetzen(() => ({ "lohn:pfaendung_1224": "an" })); expect(n(q, "lohn").gesten[0].ziel).toEqual({ view: "lohn" }); expect(JSON.stringify(n(q, "lohn"))).not.toMatch(/Joris|200/u); expect(n(q, "teamleiter").kopf).toContain("nur die Lohnbuchhaltung"); schalterLeserSetzen(() => ({})); });
  it("Verbandbuch : der Schirm ; ein frischer Unfall bleibt ein Notfall", () => { expect(n("Der Unfall von Joris ist bearbeitet", "verwaltung").gesten[0].ziel).toEqual({ view: "medizinisch" }); expect(n("Trag beim Unfall von Joris die BG-Anzeige ein", "lohn").gesten[0].ziel).toEqual({ view: "lohn" }); for (const q of ["Es gab einen Unfall", "Unfall, Joris blutet"]) expect(n(q, "verwaltung"), q).toBe(null); expect(n("Der Unfall ist bearbeitet", "fuhrpark")).toBe(null); });
});
describe("Z0, 25.12.2026 : die vier falschen Antworten", () => {
  it("Geburtstage : der Zeitraum bleibt, « Karte » ist kein Name", () => { for (const [a, b] of [["wer hat heute Geburtstag oder diese Woche, ich muss Karte machen", "Wer hat diese Woche Geburtstag?"], ["wer hat im januar geburtstag, für die liste", "Wer hat im Januar Geburtstag?"], ["wer hat heute geburtstag", "Wer hat heute Geburtstag?"]]) expect((v(a) || { satz: a[0].toUpperCase() + a.slice(1) + "?" }).satz, a).toBe(b); expect(v("Trag den Geburtstag von Dario ein: 12.03.1990")).toBe(null); });
  it("Krankmeldungen seit Mittag, nie der Chat", () => { expect(satz("hat jemand geschrieben krank seit mittag")).toBe("Welche Krankmeldungen sind heute seit 12:00 Uhr eingegangen?"); expect(satz("wer hat sich krank gemeldet seit 9 uhr")).toBe("Welche Krankmeldungen sind heute seit 9:00 Uhr eingegangen?"); expect(v("Wer ist seit Montag krank?")).toBe(null); });
  it("Untersuchung : niemandem geschrieben, kein Name, die eigene Aufgabe mit ihrem Tag", () => { const a = v("an alle wo g25 fehlt schreiben und mir aufgabe montag nachfragen"); expect(a.kopf).toContain("nicht verschickt"); expect(a.chips[0].frage).toBe("Weise der Verwaltung eine Aufgabe zu: Fehlende Untersuchungen nachfragen, bis 28.12.2026"); expect(JSON.stringify(a)).not.toMatch(/Dario|Joris|G ?25/u); });
});
