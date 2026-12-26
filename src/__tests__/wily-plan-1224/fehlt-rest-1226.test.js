// A1 26.12.2026 : FEHLT-1225 neu gespielt auf Zug 67 (222 Sätze). Je Reparatur die Sätze, die durchgehen müssen, und die Nachbarn, die nicht kippen dürfen.
import { describe, it, expect } from "vitest"; import { fehltRest } from "../../modules/assistent/voll1224/fehltRest1226.js"; import { werteImSatz } from "../../modules/assistent/voll1224/werteImSatz1225.js"; import { zweiBitten } from "../../modules/assistent/voll1224/zweiAuftraege1225.js"; import { fehltSatz } from "../../modules/assistent/voll1224/mundFehlt1225.js";
const ORTE = ["Musterstadt Gbf", "Testdorf BÜ", "Modellingen Hbf", "Übungstal Tunnel"], LEUTE = ["Enno Sandmark", "Piet Entwurf", "Joris Fernbach", "Elif Übungsberg", "Bruno Probst-Probe"], jetzt = new Date("2026-12-26T08:00:00Z");
const welt = { data: { weeks: [{ tag: "KW52", monday: "2026-12-21T00:00:00.000Z", blocks: ORTE.map((o) => ({ titles: Array(7).fill(o), days: Array(7).fill({}), pers: [] })) }], stammdaten: { mitarbeiter: LEUTE.map((name, i) => ({ id: `m${i}`, name })), projekte: [{ name: "Projekt Übung Eins" }, { name: "Projekt Übung Zwei" }] } } };
const f = (q, drole = "chefin") => fehltRest(q, { welt, drole }), kopf = (q, d) => (f(q, d) || {}).kopf || "";
describe("ein Satz, den Karte oder Leser schon kennt", () => {
  it.each([
    ["schmeiß den joris überall raus, handy geklaut", "master", /^⇢g:konto_sperren Sperr den Zugang von Joris Fernbach$/], ["stell auf dunklen modus", "master", /^Dunkelmodus ein$/], ["Welche Nummer bekommt die nächste Rechnung?", "master", /Rechnungsnummer/],
    ["der aufkleber von Warnleuchte 7 is ab, mach nen neuen, selber code", "material", /^QR-Etiketten drucken: Warnleuchte 7$/], ["wo klemmt's grade, jib mir die drei schlimmsten", "projektmanager", /plan-f31/],
    ["erstell die auswertung überstunden q4", "lohn", /im 4\. Quartal Überstunden/], ["druck mir den von musterstadt heute aus", "lnb", /^Druck den Leistungsnachweis Musterstadt Gbf von heute$/],
    ["die rückjabe von der elif war falsch, mach dit rückgängig", "material", /^⇢g:mk_rueck Die Rückgabe durch \S+.* war falsch$/], ["Buch vier baken statt vierzehn", "material", /^⇢g:mk_menge Berichtige die Buchung von 14 Baken auf 4$/], ["Buch vier baken statt vierzehn, weil falsch gezählt", "material", /auf 4: Falsch gezählt$/], ["welche preise hat Kunde Eins", "projektmanager", /^⇢koo-f7 #kundenpreis welche preise hat Kunde Eins$/],
  ])("« %s »", (q, d, re) => { expect(f(q, d)).toMatch(re); });
});
describe("was die App nicht kann, wird gesagt ; nie eine Karte, die etwas anderes tut", () => {
  it.each([
    ["Schieb die Mail an die Fwd nochma an und sach mir wenn se durch is", "master", /Welche E-Mail/],
    ["sag die Begehung am Montag ab, da is ja keener", "qm", /nichts abzusagen/], ["sag bescheid wenn n projekt über neunzig prozent budget is", "statistiker", /nicht einrichten/],
    ["Gibt es für die Schicht in Übungstal eine besondere Anweisung vom Kunden?", "teamleiter", /nicht als eigenes Feld/], ["schmeiß die Testbaustelle raus, die heeßt Test 123", "master", /„Test 123“ finde ich/], ["bericht für das projekt bitte bis 31.", "statistiker", /Für welches Projekt/],
  ])("« %s »", (q, d, re) => { expect(kopf(q, d)).toMatch(re); });
  it("die Projekte stehen als Knöpfe da", () => { expect(f("bericht für das projekt bitte bis 31.", "statistiker").chips.map((c) => c.text)).toEqual(["Projekt Übung Eins", "Projekt Übung Zwei"]); });
});
it.each([["stundensatz für nen posten bei kunde eins ab januar achtunddreißig fuffzig", "Eins für 100 SI den Preis 38,5 €"], ["stundensatz für nen posten bei kunde eins ab januar 38,50 €", "Eins für 100 SI den Preis 38,5 €"], ["preis für 100 SI bei kunde zwei 41 euro", "Zwei für 100 SI den Preis 41 €"]])("ein Betrag ist ein Auftrag : %s", (q, soll) => { const f = (drole) => fehltRest(q, { welt: { data: { ...welt.data, stammdaten: { ...welt.data.stammdaten, kunden: ["Kunde Eins", "Kunde Zwei"] } } }, drole }); expect(f("chefin")).toMatch(new RegExp(`^⇢g:kunde_preis Trag beim Kunden ${soll}`, "u")); expect(f("kraftstoff")).toBeNull(); });
it.each(["was kostet eine Warnleuchte"])("kein Preis erfragt : %s", (q) => expect(fehltRest(q, { welt: { data: { ...welt.data, stammdaten: { ...welt.data.stammdaten, kunden: ["Kunde Eins", "Kunde Zwei"] } } }, drole: "chefin" })).toBe(null));
it("mit Zahl im Namen des Kunden bleibt es eine Frage", () => expect(fehltRest("welche preise hat kunde zwei für 100 SI", { welt: { data: { ...welt.data, stammdaten: { kunden: ["Kunde Zwei"] } } }, drole: "chefin" })).toMatch(/^⇢koo-f7/));
describe("die App der Mitarbeiter", () => {
  it.each([["du machst bei mir G25 bis nächste jahr dezember ja, arzt geh ich später", /nicht verlängern/], ["wann ich hab doktor für die g fünfundzwanzig", /Termin für die G25/], ["Audit frage 5, mach da nein weg, sonst chef sauer", /nur das Qualitätsmanagement/], ["sag ma wieviel geld hat die firma aufm konto", /sehe ich hier nicht/]])("« %s »", (q, re) => { expect(kopf(q, null)).toMatch(re); });
  it.each(["Ich komme heute 30 Minuten später", "Ich komme heute später, ich bin krank und muss zum Arzt", "bis wann gilt meine G25", "Schreib der Verwaltung: Wann ist mein Termin für die G25?", "ich bin krank und war beim arzt wegen g25", "wie viel geld bekomme ich"])("Nachbar « %s »", (q) => { expect(f(q, null)).toBe(null); });
});
describe("wie in einer echten Firma", () => {
  it("« später, ich muss zum Arzt » nimmt den Grund mit", () => { expect(f("Ich komme heute später, ich muss zum Arzt", null)).toBe("Schreib der Disposition: Ich komme heute später, ich habe einen Arzttermin"); });
  const zwei = (l) => ({ ...welt, data: { ...welt.data, stammdaten: { mitarbeiter: l.map((name, i) => ({ id: `z${i}`, name })) } } }), Q = "schmeiß den joris überall raus, handy geklaut";
  it("dieselbe Person zweimal in der Liste ist eine", () => { expect(fehltRest(Q, { welt: zwei(["Joris Fernbach", "Joris Fernbach"]), drole: "master" })).toBe("⇢g:konto_sperren Sperr den Zugang von Joris Fernbach"); });
  it("zwei mit demselben Vornamen : erst fragen, nie raten", () => { const r = fehltRest(Q, { welt: zwei(["Joris Fernbach", "Joris Probe"]), drole: "master" }); expect(r.kopf).toMatch(/Wessen Zugang/); expect(r.chips).toHaveLength(2); });
  it("die Stunden eines Projekts und der Teil in der Nacht", () => { expect(zweiBitten("summe stunden projekt übung eins dezember und wie viel davon nachts", { welt, jetzt, kontext: { drole: "lnb" }, ordre: () => true })[1].satz).toBe("⇢pro-f3 Stunden Projekt Übung Eins im Dezember nachts"); });
});
describe("die Nachbarn bleiben, wo sie waren", () => {
  it.each([
    ["Nimm die Rückgabe von Elif an", "material"], ["Piet hat drei Baken zurückgegeben", "material"], ["Buch vier Baken als Verbrauch", "material"], ["rückgabe vom kombi 3 war falsch, mach rückgängig", "fuhrpark"], ["Joris hat sein Handy verloren", "master"], ["schmeiß den joris raus, handy geklaut", "verwaltung"],
    ["Schick den Leistungsnachweis von Musterstadt nochmal per Mail", "lnb"], ["Schick die Mahnung nochmal per Mail", "chefin"], ["wie viele abweichungen hatte musterstadt dieses jahr", "qm"], ["wie viele Verstöße hatn der Bruno dies Jahr", "qm"], ["sag die schicht in musterstadt am freitag ab", "einsatzleiter"], ["sag mir bescheid wenn der LN von Musterstadt da ist", "lnb"],
    ["Bericht für Projekt Übung Eins", "statistiker"], ["Lösch die Baustelle Testdorf", "master"], ["wo klemmt es heute", "einsatzleiter"], ["Welche Abweichungen gab es letztes Jahr?", "qm"], ["Druck den Plan für diese Woche", "einsatzleiter"], ["Druck den Lieferschein von Musterstadt", "lnb"],
  ])("« %s » (%s)", (q, d) => { expect(f(q, d)).toBe(null); });
});
describe("an der Quelle", () => {
  it("« Übung eins Dezember » ist ein Projekt und ein Monat, nicht der 01.12.", () => { const w = werteImSatz("summe stunden projekt übung eins dezember", { welt, jetzt }); expect(w.monat).toBe("Dezember"); expect(w.tag).toBe(""); expect(w.projekt).toMatch(/übung (?:eins|1)$/iu); });
  it("« am eins dezember » bleibt ein Tag", () => { expect(werteImSatz("Plane Enno am 1. Dezember", { welt, jetzt }).tag).toMatch(/^01\.12\./); });
  it("« … und wie oft » bleibt ein Satz", () => { expect(zweiBitten("zeig mir wer im dezember lohndaten exportiert hat und wie oft", { welt, jetzt, kontext: { drole: "master" }, ordre: () => true })).toBe(null); });
  it("« reinschreiben » ist kein Einschreiben", () => { const Q = "a-9006 stornieren, der kunde hat abgesagt, grund mit reinschreiben"; expect(JSON.stringify(fehltSatz(Q, { drole: "projektmanager", w: { ...werteImSatz(Q, { welt, jetzt }), kunden: [], k1: "", heute: "2026-12-26" } }) || "")).not.toMatch(/Postbuch/); });
});
