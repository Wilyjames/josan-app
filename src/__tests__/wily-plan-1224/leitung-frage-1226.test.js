// A1 26.12.2026 : sechzig neue Fragen der Leitung, ohne Blick in den Code geschrieben. Hier je Ursache ein paar Sätze, und die Aufträge, die daneben nicht kippen dürfen.
import { describe, it, expect } from "vitest"; import { leitungFrage, zweiteFrage, halberSatz, projekteImSatz } from "../../modules/assistent/voll1224/leitungFrage1226.js"; import { mitLeitung } from "../../lib/assistent/wissen/fragen/leser/leitung1226.js"; import { zeitVon } from "../../lib/assistent/gesprochenVerwaltung1224.js"; import { zeitenLesen } from "../../lib/assistent/wissen/fragen/statFrage1224.js";
const ORTE = ["Musterstadt Gbf", "Testdorf BÜ", "Beispielhausen Bf", "Probeheim Strecke", "Modellingen Hbf", "Übungstal Tunnel"], LEUTE = ["Enno Sandmark", "Cleo Musterfeld", "Piet Entwurf", "Nico Versuch", "Gesa Platzhalter", "Arvid Brachfeld"];
const welt = { data: { weeks: [{ tag: "KW52", monday: "2026-12-21T00:00:00.000Z", blocks: ORTE.map((o) => ({ titles: Array(7).fill(o), days: Array(7).fill({}), pers: [] })) }], stammdaten: { mitarbeiter: LEUTE.map((name, i) => ({ id: `m${i}`, name })) } } }, jetzt = new Date("2026-12-26T09:00:00+01:00"), f = (q, drole = "chefin") => leitungFrage(q, { welt, jetzt, kontext: { drole, person: { name: "Muster Büro" } } });
describe("Fragen der Leitung", () => {
  it.each([
    ["wie viel umsatz im november und wie wars im november letztes jahr", /wi-f35 Umsatz November 2026 im Vergleich zu November 2025/],
    ["Bei welchem Kunden bleibt am meisten übrig?", /wi-f13 .*meisten Gewinn/], ["welcher kunde bringt uns am wenigsten gewinn", /wi-f13 .*wenigsten Gewinn/],
    ["welche nachträge sind noch offen und wieviel geld ist das", /pro-f4 .*Betrag/], ["vergleich mal übung eins mit übung zwei", /pro-f3 Vergleich Projekt Übung Eins und Projekt Übung Zwei/],
    ["wie viele stunden sind bei projekt übung drei noch übrig", /pro-f3 Soll gegen Ist Projekt Übung Drei$/], ["gibts neue aufträge für januar", /Projekte beginnen im Januar/],
    ["was liegt bei mir zum freigeben", /freigeben/], ["welche anträge muss ich noch entscheiden", /Anträge sind offen/], ["wie viele leute haben wir gewerblich", /pers-f9/],
    ["seit wann ist gesa bei uns und ist die noch in der probezeit", /pers-f15 .*Gesa Platzhalter/], ["Wie viele Stunden sind bei Cleo diesen Monat drauf, sie fragt mich dauernd", /Stunden hat Cleo Musterfeld diesen monat/i],
    ["Von wem hab ich noch keine Krankmeldung bekommen obwohl er als krank drin steht", /Bescheinigung vom Arzt/], ["welche sipo nachweise laufen bis ende märz ab", /SiPo-Nachweise laufen bis 31\.03\.2027/],
    ["wer kann heute nacht in musterstadt einspringen", /plan-f32 .*nachts einspringen in Musterstadt Gbf/], ["sind über silvester alle baustellen besetzt", /31\.12\.2026 bis 01\.01\.2027/], ["gab es diese woche ärger auf den baustellen", /plan-f31/],
    ["hat der nico helm und weste schon bekommen", /Schutzausrüstung hat Nico Versuch/], ["Warum hat Piet für Dienstag abgesagt?", /plan-f4 Piet Entwurf abgesagt am 29\.12\.2026/],
  ])("« %s »", (q, re) => { expect(f(q)).toMatch(re); });
  it("vor Ort : wer es sieht, bekommt die Meldungen ; der Teamleiter bekommt es gesagt", () => { expect(f("sind heute alle da in beispielhausen oder fehlt einer")).toMatch(/plan-f22/); expect(f("sind heute alle da in beispielhausen oder fehlt einer", "teamleiter").kopf).toMatch(/siehst du in diesem Profil nicht/); });
  it("die Bestellung des Kunden steht nicht in der App", () => { expect(f("Haben wir in Übungstal mehr Leute hingeschickt als der Kunde bestellt hat?").kopf).toMatch(/steht nicht in der App: Übungstal Tunnel/); });
  it("zwei Fragen zu den Häusern", () => { expect(f("Was zahlen wir für die Unterkünfte und steht da was leer?")).toHaveLength(2); });
  it.each(["trag nico am montag krank ein", "schick cleo eine nachricht: helm mitbringen", "bestell zehn warnwesten für nico", "genehmige den antrag von piet", "Gib Nico einen Helm", "erinnere mich an die Nachträge und das Geld", "nimm Piet am Dienstag raus, er hat abgesagt", "Wer arbeitet morgen?", "Wie viele Mitarbeiter haben wir?", "Welcher Kunde macht am meisten Umsatz?", "Wann ist die nächste Schicht von Enno?", "Leg mir eine Aufgabe an: Nachträge mit Betrag prüfen"])("bleibt, wie es war : « %s »", (q) => { expect(f(q)).toBe(null); });
  it("der Mitarbeiter ist nicht gemeint", () => { expect(leitungFrage("was liegt bei mir zum freigeben", { welt, jetzt, kontext: { drole: null } })).toBe(null); });
});
describe("die zweite Hälfte", () => {
  const o = { welt, jetzt };
  it("Tag, Ort und Projekt gelten weiter", () => { expect(zweiteFrage("wer ist da sicherungsaufsicht", "wann geht am montag in modellingen los", o)).toBe("Wer ist am 28.12.2026 in Modellingen Hbf SA?"); expect(zweiteFrage("was haben wir schon abgerechnet", "wie stehen wir bei Projekt Übung 1", o)).toBe("Was haben wir schon abgerechnet für Projekt Übung Eins?"); expect(zweiteFrage("wer ist in Testdorf", "wann geht es in modellingen los", o)).toBe(null); });
  it("ein halber Satz wird nicht geteilt", () => { expect(halberSatz("hat der nico seine warnweste", "helm schon gekriegt oder fehlt da noch was")).toBe(true); expect(halberSatz("ist nico krank", "wer springt ein")).toBe(false); expect(halberSatz("hat nico bestätigt", "schick ihm den plan")).toBe(false); });
  it("Projekte mit Ziffer", () => { expect(projekteImSatz("übung 1 gegen Projekt übung zwei")).toEqual(["Projekt Übung Eins", "Projekt Übung Zwei"]); });
});
describe("Zeiten", () => {
  it("die nächsten zwei Wochen", () => { expect(zeitVon("wer hat in den nachsten zwei wochen geburtstag")).toBe("in den nächsten zwei wochen"); expect(zeitVon("geburtstage nachste woche")).toBe("nächste Woche"); });
  it("derselbe Monat in zwei Jahren", () => { expect(zeitenLesen("umsatz november 2026 im vergleich zu november 2025", { heute: "2026-12-26", monate: ["2026-11"] }).map((p) => (p.p || p).wort)).toEqual(["November 2026", "November 2025"]); });
});
describe("die Zusätze der Leser", () => {
  const nimm = (id, x, a = { kopf: "alt", zeilen: [] }) => mitLeitung({ [id]: { leser: () => a } })[id].leser(x), fz = { zeit: {}, text: "", roh: "" };
  it("Gewinn je Kunde : ein halber Gewinn steht nie vorn", () => { const bild = { jahre: ["2026"], baustellen: [{ titel: "A", kunde: "Kunde Eins", ergebnis: 500, erloes: { betrag: 900 } }, { titel: "B", kunde: "Kunde Zwei", ergebnis: 9000, erloes: { betrag: 9900 } }, { titel: "C", kunde: "Kunde Zwei", ergebnis: null, erloes: { betrag: 10 } }] }, r = nimm("wi-f13", { drole: "chefin", f: { ...fz, text: "Welcher Kunde bringt am meisten Gewinn" }, q: { wirtschaftBild: bild }, weeks: [] }); expect(r.kopf).toMatch(/Kunde Eins: 500,00 € Gewinn\. Bei 1 Kunden fehlen/); expect(JSON.stringify(r.zeilen)).toMatch(/Kunde Zwei: noch nicht sicher/); });
  it("ohne das Wort bleibt die Antwort", () => { expect(nimm("wi-f13", { f: { ...fz, text: "Welcher Kunde macht am meisten Umsatz" }, q: {} }).kopf).toBe("alt"); expect(nimm("pro-f4", { f: { ...fz, text: "Welche Nachträge sind fällig" }, q: {} }).kopf).toBe("alt"); });
  it("das Geld der Nachträge, und was keinen Betrag hat", () => { const r = nimm("pro-f4", { f: { ...fz, text: "offen, mit Betrag" }, q: { projekteListe: { projekte: [{ id: "p", titel: "P1" }], nachtraege: [{ status: "eingereicht", betrag: 200, betreff: "Zaun", projektId: "p" }, { status: "erfasst", betreff: "Tor", projektId: "p" }, { status: "genehmigt", betrag: 900 }] } } }); expect(r.kopf).toBe("2 Nachträge sind noch nicht vom Kunden genehmigt, zusammen 200,00 €. Bei 1 steht kein Betrag."); });
});
