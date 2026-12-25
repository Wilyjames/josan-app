import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => k === "doku:bautagebuch" }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { mundart, maTreu } from "../../modules/assistent/voll1224/maMundart1225.js"; import { maWendung } from "../../modules/assistent/voll1224/maWendung1225.js"; import { antwortFremd } from "../../modules/assistent/voll1224/antwortWache1225.js"; import "../../modules/assistent/voll1224/ma.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
// Alle Namen sind erfunden. Gelesen wird wie in der App des Mitarbeiters.
const stamm = [["m1", "Max Muster"], ["m2", "Eva Probe"], ["m7", "Sverre Morgental"], ["m8", "Arvid Brachfeld"]].map(([id, name]) => ({ id, name }));
const W = { welt: { ma: { weeks: [], stamm, name: "Max Muster", maId: "m1", antraege: [], ist: {}, anwesen: {}, material: {}, frei: () => true, fehlt: () => false } }, kontext: { drole: null, person: { name: "Max Muster", maId: "m1" } }, jetzt: new Date("2027-01-06T08:00:00Z"), faden: [], ordre: () => false };
const satz = (q) => { const u = unterwegs(q, W, false); return u && u.satz ? u.satz : u && u.f ? `F: ${u.f.saetze.map((x) => x.text).join(" ")}` : null; };
beforeAll(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));

describe("Mundart und Akzent werden Hochdeutsch, alles andere bleibt", () => {
  it.each([
    ["i ko am dienschdag net, frog da arvid ob er mit mir dauscht", "ich kann am Dienstag nicht, frag den arvid ob er mit mir tauscht"],
    ["wann fang ma morgn o", "wann fang mal morgen an"], ["wo muss i moin fria hi", "wo muss ich morgen früh hi"],
    ["granknschein", "Krankenschein"],
  ])("%s", (a, b) => expect(mundart(a, { namen: ["Arvid"] })).toBe(b));
  it.each(["Wo arbeite ich morgen?", "Ich bin krank", "Wie viele Überstunden habe ich?", "Ile mam godzin w tym miesiącu?", "de ce nu am primit banii", "hoy no puedo ir a trabajar", "Bu ay kaç saat çalıştım?", "Schreib Eva: i ko ned", "Wann kommt mein Geld?", "ce duba mi-au dat", "who do i ring if there's a problem", "i'm running a bit late", "est-ce qu'on m'a donné mes chaussures de sécurité", "Ich möchte Urlaub vom 3.3. bis 7.3."])("unverändert : %s", (q) => expect(mundart(q, { namen: ["Eva"] })).toBe(q));
  it("ein Name bleibt ein Name", () => expect(mundart("sag dem Moin er soll warten", { namen: ["Moin"] })).toContain("Moin"));
});
describe("Eine kurze Meldung verschluckt nichts und erfindet nichts", () => {
  it("der Wagen und das Teil bleiben", () => expect(maTreu("Das Auto ist kaputt", "reifen vorne links platt beim kombi 4")).toBe("Am Auto ist ein Schaden: Reifen vorne links platt beim kombi 4"));
  it("die Minuten bleiben", () => expect(maTreu("Ich komme später", "komme 20 minuten später")).toContain("20 minuten"));
  it("Feierabend braucht sein Wort", () => { expect(maTreu("Ich mache Feierabend", "urlaub fertig eingetragen im mai")).toBe(null); expect(maTreu("Ich mache Feierabend", "bin fertig")).toBe("Ich mache Feierabend"); });
});
describe("Wendungen der Baustelle : der ganze Weg", () => {
  it.each([
    ["urlaub im april wieder streichen", "Storniere meinen Urlaub im April"], ["wo bleibt mein tankgeld", "Wann bekomme ich mein Tankgeld?"], ["telefonnummer vom sakra", "Wie ist die Nummer vom Sakra?"],
    ["wie viele stunden hatte ich letzte woche", "Wie viele Stunden habe ich letzte Woche gearbeitet?"], ["wie viel hab ich verdient im november", "Wie viel habe ich im November verdient?"], ["ich will am 7. januar frei haben arzt termin", "Ich möchte Urlaub am 7.1."],
    ["gestern war ich bis 18 uhr da, trag das ein", "Melde meine Ist-Zeiten gestern bis 18 Uhr"], ["hab den zettel vom arzt hier, wohin damit", "Wo gebe ich den Krankenschein ab?"], ["tankbeleg hab ich verloren", "Ich habe den Tankbeleg verloren"],
    ["ich find mei tankquittung nemme, sag em büro bscheid, 62 euro mitm kombi 4", "Schreib der Disposition: Ich finde mein tankquittung nicht mehr, sag dem büro Bescheid, 62 euro mit dem kombi 4"], ["stau auf der a5 komme 20 min später", "Ich komme 20 min später, stau auf der a5"],
    ["schick mir den plan für nächste woche", "Zeig mir meinen Plan nächste Woche"], ["wie heißt die baustelle am montag", "Wo arbeite ich am Montag?"], ["mir fehlen noch zwei warnlampen", "Melde fehlendes Material: zwei warnlampen"],
    ["hab ich gestern den ln abgegeben", "Welche Leistungsnachweise fehlen gestern?"], ["ich will mit sverre tauschen am samstag", "Ich möchte die Schicht am Samstag mit Sverre Morgental tauschen"], ["sverre schreiben dass ich später komme", "Schreib Sverre: Ich später komme"],
  ])("%s → %s", (a, b) => expect(satz(a)).toBe(b));
  it("wo das Auto steht, weiß die App nicht, und sie sagt es", () => expect(satz("wo steht das auto")).toContain("zeigt deine App nicht"));
  it("der Lohn eines anderen bleibt zu", () => expect(satz("was verdient eva")).toContain("Was andere verdienen, kann ich dir nicht sagen"));
  it.each(["Ich habe meinen Urlaub im April", "Wer hat den Urlaub von Eva gestrichen", "Schreib der Disposition: mir fehlen zwei Lampen", "Mir fehlen zwei Stunden", "Meine neue Telefonnummer ist 0151 0000000", "Hab ich am 7. Januar frei?", "Was passiert, wenn der Tankbeleg verloren ist?", "Kollege war gestern bis 18 Uhr da", "Wo ist mein Zimmer?"])("nicht umgeschrieben : %s", (q) => expect(maWendung(q, { tag: /gestern/u.test(q) ? "gestern" : "", uhr: "18" })).toBe(null));
});
describe("Dritte neue Liste, und die Wache vor der Antwort", () => {
  it.each([
    ["arvid is ned da, was solln mia mocha", "Arvid ist nicht da"], ["brauchen 300 euro vorher von lohn, miete zahlen", "Ich brauche einen Vorschuss von 300 Euro: Miete zahlen"], ["brauche dringend 150 euro", "Ich brauche einen Vorschuss von 150 Euro"],
    ["kann ich lohn früher bekommen", "Ich brauche einen Vorschuss"], ["kranke ich bis sonntag", "Ich bin krank bis Sonntag"], ["hab getankt 74 euro 20 diesel bus 3", "Lade meinen Tankbeleg hoch: 74,20 Euro"], ["auto voll getankt 61,30", "Lade meinen Tankbeleg hoch: 61,30 Euro"],
    ["kann eva mich morgen abholen", "Schreib Eva: Kannst du mich morgen abholen?"], ["ich hab meinen plan nicht bestätigt mach das", "Bestätige meine Woche"], ["muss mein kind abholen kann ich 14 uhr gehen", "Schreib der Disposition: Muss mein kind abholen kann ich 14 uhr gehen"],
  ])("%s → %s", (a, b) => expect(satz(a)).toBe(b));
  it("ein anderer Tag wird nie « heute von 3 bis 8 »", () => { expect(maTreu("Ich habe heute von 3 bis 8 gearbeitet", "hab am 3 dezember 10 stunden gemacht nicht 8")).toMatch(/^Schreib der Disposition: /u); expect(maTreu("Ich habe heute von 7 bis 15 gearbeitet", "heute sieben bis drei gearbeitet")).toBe("Ich habe heute von 7 bis 15 gearbeitet"); });
  it("ein Stromschlag : zuerst helfen, 112", () => expect(satz("hab strom schlag gekriegt")).toContain("112"));
  it("« du verstehst mich nicht » geht nicht als Nachricht ans Büro", () => expect(satz("du verstehst mich nicht")).toContain("Entschuldigung"));
  it.each([["ma-f8", "rede polnisch mit mir"], ["ma-f8", "wieviel km darf ich fahren"], ["ma-f14", "wann muss ich hier raus"], ["ma-f7", "wo bleibt mein tankgeld"], ["ma-f17", "wer wohnt mit mir"]])("%s antwortet nicht auf « %s »", (id, q) => expect(antwortFremd(id, q)).toBeTruthy());
  it.each([["ma-f8", "Wer fährt mit mir?"], ["ma-f8", "wer nimmt mich mit"], ["ma-f8", "wer holt mich ab"], ["ma-f14", "Läuft mein Führerschein ab?"], ["ma-f7", "Wo schlafe ich?"], ["ma-f17", "Mit wem arbeite ich heute?"], ["ma-f6", "Hab ich am Montag Urlaub?"], ["ma-f8", "cine conduce mâine?"], ["ma-f8", "who drives with me"], ["ma-f1", "irgendwas mit mir"]])("%s bleibt für « %s »", (id, q) => expect(antwortFremd(id, q)).toBe(null));
});
describe("Ein Tipp statt ein Weg durch die Menüs (wie in der App, mit ma.js)", () => {
  it.each([["Ich muss tanken", "Ich brauche Tankgeld"], ["Batterie vom Transporter defekt", "Mein Anliegen: Batterie vom Transporter defekt"], ["Das Funkgerät ist kaputt", "Mein Anliegen: Das Funkgerät ist kaputt"]])("%s → %s", (a, b) => expect(satz(a)).toBe(b));
  it.each(["Ich bin verletzt", "Der Kollege ist verletzt", "Ich habe mich verletzt, Batterie defekt"])("zuerst 112 : %s", (q) => expect(satz(q)).toContain("112"));
});
describe("Beim Spielen im Telefon gefunden (203 Sätze hintereinander)", () => {
  it.each([["krank ab morgen", "Ich bin krank ab morgen"], ["krank ab 28.12.", "Ich bin krank ab 28.12."], ["Geld für Diesel", "Ich brauche Tankgeld"], ["ab wieviel uhr am montag", "Wann fange ich am Montag an?"], ["wo krieg ich neue batterien fürs funkgerät", "Mein Anliegen: Wo krieg ich neue batterien fürs funkgerät"], ["kleinwagen 7 ist dreckig von wem", "Am Auto ist ein Schaden: Kleinwagen 7 ist dreckig von wem"], ["kann bruno mich morgen abholen", "Schreib der Disposition: Kann bruno mich morgen abholen"]]])("%s → %s", (a, b) => expect(satz(a)).toBe(b));
  it("Unfall mit dem Auto : zuerst 112, dann zwei Wege", () => expect(satz("Unfall mit dem Auto")).toContain("112"));
  it("warum weniger Lohn : die ehrliche Antwort, auch mit « letzten Monat »", () => expect(satz("warum ist mein lohn weniger wie letzten monat")).toContain("Warum sich dein Lohn ändert"));
});
