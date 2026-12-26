// A4, 26.12.2026 — Des ordres dits comme des questions, avec « mo », « di » ou un nom de famille seul : le CONTENU de la carte compte. Et une vraie question reste une question. Tout est inventé.
import { it, expect, vi, describe } from "vitest";
import * as A from "./a4-welt-1225.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "smart.staffelstab_lage": "ein" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl, planFrage } = await import("../../modules/assistent/handelnBuero.js"), { hausFrei } = await import("../../modules/assistent/voll1224/hausFrei1226.js"), { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js");
const { gewacht } = await import("../../modules/assistent/voll1224/kartenWache.js"), { mitRest } = await import("../../modules/assistent/restGesagt1225.js");
const F = "fahrgemeinschaft", U = "unterkunft", P = "projektmanager";
schalterLeserSetzen(() => KARTE);
describe("der Auftrag kommt mit seinem Inhalt an", () => {
  it.each([
    [U, "Kann Sverres Zimmer noch zwei Nächte dazubekommen?", /Unterkunft von Sverre Morgental um 2 Nächte/u],
    [U, "brachfeld zieht später ein, 5.1.", /Einzug von Arvid Brachfeld .*05\.01\.2027/u],
    [U, "tannreich ab di neuer bewohner muster", /für Linus Tannreich ab 29\.12\.2026/u],
    [U, "Ich seh Odas Buchung endet morgen, Oda braucht das Bett aber noch bis Donnerstag", /Oda Leerstein bis 31\.12\.2026/u],
    [U, "Wir brauchen das Haus in Testdorf bis zum Projektende, zieh den Mietvertrag entsprechend raus", /^Verlängere den Vertrag/u, /Kündige/u],
    [U, "mir hent a neis Haus, Haus Übung, fünf Betta, trag des ei", /Haus Übung an: 5 Betten/u],
    [U, "äh an alle in der Pension, nein in der Wohnung, dass der Vermieter vorbeischaut", /Der Vermieter schaut vorbei/u],
    [F, "Dürfte Herr Brachfelds Fahrgemeinschaft morgen den Kombi 4 bekommen?", /Fahrt von Arvid Brachfeld am 26\.12\.2026 bekommt den Kombi 4/u],
    [F, "wer fährt mit wem mo: max mit arvid nach testdorf", /nach Testdorf BÜ am 28\.12\.2026 an, Fahrer Max Muster/u],
    [F, "Die Montagsfahrt ist längst gefahren, warum steht die noch offen? Ändere das!", /am 21\.12\.2026 ist gefahren/u],
    [F, "Wir rollen erst um halb acht statt um sieben", /um 30 Minuten später \(bisher 07:00\)/u],
    [F, "Piet bei Ida, nein, bei Linus mitnehmen", /Setz Piet Entwurf ins Auto von Linus Tannreich/u, /Ida/u],
    [F, "Treffpunkt isch jetzt beim Bäcker, net am Lager, mach des nom.", /Bäcker/u, /Lager/u],
    [F, "damit wir nicht im stau stehen, setz die abfahrt auf viertel vor fünf", /Abfahrt auf 04:45/u, /Verspätung/u],
    [P, "Der Kostenrahmen für Hanau Süd steigt auf 120 Mille", /120\.?000 Euro/u],
    [P, "Modellingen nicht Ende März, Ende April", /Modellingen Hbf bis 30\.04\.2027/u, /März|31\.03/u],
    [P, "Kunde Sechs erfassen", /Kunden (?:Kunde )?Sechs an/u],
    [P, "Mach beim Probeheim no zwoihundert Stund druff.", /plus 200/u],
  ])("%s : %s", (d, q, soll, nie) => { const s = A.satzVon(q, d, { bueroBefehl, unterwegs }); expect(s).toMatch(soll); if (nie) expect(s).not.toMatch(nie); });
});
it("erst der Grund, dann der Auftrag : eine einzige Karte", () => {
  for (const [d, q] of [[F, "Arvid hat kein Auto, häng ihn an Ennos Fahrt"], [U, "mit Vermieter gesprochen, Pension weiter bis April"], [P, "Die Baustelle Hanau ist fertig, schließ sie ab zum 31."]]) expect(zweiBitten(q, { welt: A.welt, jetzt: A.JETZT, kontext: { drole: d }, ordre: (s) => !!bueroBefehl(s, { welt: A.welt, jetzt: A.JETZT, kontext: { drole: d } }) }), q).toBe(null);
});
it("ein unbekannter Name vor « mit » : der Mitfahrer wird nicht zum Fahrer", () => {
  const r = hausFrei("wer fährt mit wem mo: zenobia mit arvid nach testdorf", { welt: A.welt, jetzt: A.JETZT, drole: F }); expect(r.satz).toMatch(/28\.12\.2026/u); expect(r.satz).not.toMatch(/Fahrer/u);
  expect(hausFrei("wer fährt mit wem mo: arvid mit oda nach testdorf", { welt: A.welt, jetzt: A.JETZT, drole: F }).satz).toMatch(/Fahrer Arvid/u);
});
it("« Wir rollen erst … » ist keine Materialrolle, « nicht Ende März, Ende April » verwirft den März", () => {
  const o = { welt: A.welt, jetzt: A.JETZT, kontext: { drole: F } }, k = (titel, ...zeilen) => ({ titel, auftrag: { id: "besatzung-aendern", schritte: [{ args: {} }] }, buero: { id: "fg_versatz", satz: titel }, entwurf: { zeilen } });
  const a = k("Abfahrt verschieben", ["Fahrten", "alle"], ["Abfahrt", "07:00 Uhr wird 07:30 Uhr"]); expect(gewacht(["Wir rollen erst um halb acht statt um sieben"], a, o)).toBe(a);
  const b = k("Projekt ändern", ["Baustelle", "Testdorf BÜ"], ["Neues Ende", "30.04.2027"]); expect(gewacht(["Testdorf nicht Ende März, Ende April", "Verlängere die Baustelle Testdorf BÜ bis 30.04.2027"], b, o)).toBe(b);
  expect(gewacht(["Testdorf Ende März"], b, o)).not.toBe(b);
});
it("« häng ihn an Ennos Fahrt » ist kein Anhang, « häng das Foto an die Fahrt » schon", () => {
  const b = () => ({ titel: "Mitfahrer dazunehmen", entwurf: { art: "x", zeilen: [["Fahrt", "Enno"]] }, pruefungen: [] }), voll = (q) => JSON.stringify(mitRest(b(), q));
  expect(voll("Arvid hat kein Auto, häng ihn an Ennos Fahrt")).not.toMatch(/Noch nicht/u); expect(voll("nimm Arvid mit und häng das Foto an die Fahrt")).toMatch(/Noch nicht/u);
});
it("ein Mangel vor dem Auftrag bleibt eine eigene Meldung", () => {
  expect(zweiBitten("Im Haus Muster ist die Heizung kaputt, pack Sverre ab sofort in die Pension Probe", { welt: A.welt, jetzt: A.JETZT, kontext: { drole: U }, ordre: () => true })).toHaveLength(2);
});
it("eine echte Frage bekommt keinen Auftrag", () => {
  for (const [d, q] of [[U, "Ist Arvid weiterhin in der Pension oder schon abgereist?"], [U, "Wer wohnt im Haus Muster?"], [U, "Wie lange bleibt Oda noch?"], [U, "Wer zieht am Montag ein?"], [U, "Wo sind noch Betten frei?"], [U, "Wann endet der Vertrag für das Haus Muster?"], [F, "Wer fährt morgen mit wem?"], [F, "Wer fährt nicht mit?"], [F, "Welcher Kombi ist morgen frei?"], [F, "Wann fährt Oda los?"], [F, "Wo ist der Treffpunkt für Hanau?"], [F, "Kommt der Bus später?"], [P, "Hat der Kunde den Nachtrag schon genehmigt?"], [P, "Bis wann läuft Testdorf?"], [P, "Wie hoch ist das Budget von Hanau?"], [P, "Welcher Nachtrag ist noch offen?"], [P, "Wie viele Stunden sind in Hanau noch übrig?"]])
    expect(hausFrei(q, { welt: A.welt, jetzt: A.JETZT, drole: d }), q).toBe(null);
});
it("eine schon erkannte Frage wird kein Auftrag mehr, die Frage an den Plan bleibt beim Plan", () => {
  const o = { drole: "einsatzleiter" }, q = "wer hat denn da den letzten Mangel aufgeschrieben";
  expect(planFrage(`⇢qm-f20 in Beispielhausen Bf ${q}`, o)).toBe(false); expect(planFrage("⇢unt-f15 Wer hat morgen frei?", o)).toBe(false);
  expect(planFrage("⇢plan-f2 Wer hat morgen frei?", o)).toBe(planFrage("Wer hat morgen frei?", o));
});
it("« A-9002 nach P-9003 verschieben » ist die Zuordnung zum Projekt", () => {
  const k = { titel: "Auftrag einem Projekt zuordnen", entwurf: { art: "x", zeilen: [["Auftrag", "A-9002"], ["Projekt", "P-9003"]] }, pruefungen: [], auftrag: { id: "oeffnen", titel: "Auftrag einem Projekt zuordnen", schritte: [], vorschau: ["Auftrag einem Projekt zuordnen"] } };
  expect(gewacht(["A-9002 nach P-9003 verschieben"], k, { welt: A.welt, jetzt: A.JETZT, kontext: { drole: "projektmanager" } })).toBe(k);
});
it("steht der Ort vor dem Fragewort, bleibt es eine Frage ; die Meldung bleibt eine Meldung", async () => {
  const { amtSatz } = await import("../../modules/assistent/voll1224/auftragAmt1225.js"), o = { welt: A.welt, jetzt: A.JETZT, kontext: { drole: "einsatzleiter" } };
  for (const q of ["in Beispielhausen am Bahnhof wer hat denn da den letzten Mangel aufgeschrieben", "in Beispielhausen, wann war da der letzte Mangel"]) { expect(amtSatz(q, o), q).toBe(null); expect(unterwegs(q, { ...o, ordre: (s) => !!bueroBefehl(s, o) })?.satz || "", q).not.toMatch(/^Erfasse/u); }
  expect(amtSatz("in Beispielhausen Mangel: Absperrung fehlt", o)).toMatch(/^Erfasse eine Abweichung in Beispielhausen/u);
});
it.each([
  [F, "adresse probeheim an linus", /^Schick dem Fahrer Linus Tannreich die Adresse von Probeheim/u], [F, "standort testdorf an fahrer bus 6 jetzt", /dem Fahrer von Bus 6 die Adresse von Testdorf/u],
  [F, "wer fährt mit wem mo: max mit arvid nach testdorf", /Fahrer Max Muster, Mitfahrer Arvid Brachfeld/u], [F, "neue fahrt mo probeheim bus 5", /Probeheim.*Bus 5/u], [F, "tour oda start auf 6 30", /06:30/u],
  [F, "die Jungs vom Bus 5 sollen am Dienstag erst um 6:15 losfahren", /im Bus 5/u], [F, "Elif fährt, nicht Piet", /Mach Elif Fantasius.*statt Piet Entwurf/u], [F, "ich seh grad, Arvid ist als Fahrer drin, dabei sollte Enno ran", /Mach Enno Sandmark zum Fahrer statt Arvid Brachfeld/u], [F, "sa fahrt: bus 6 raus kombi 3 rein", /Kombi 3 statt Bus 6/u],
  [U, "besorg Linus ein Zimmer in Testdorf", /Linus Tannreich.*in Testdorf/u], [U, "Oda raus aus Pension Probe", /aus Pension Probe/u], [U, "Miete Pension, nee, Wohnung Modell ist beglichen", /Wohnung Modell/u], [U, "mietrückstand geklärt arvid bleibt", /von Arvid Brachfeld/u], [U, "Kommentar an die Unterkunft in Probeheim: Hausmeister heißt Herr Muster", /^(?!.*Haus Muster)/u],
  [U, "hotel testdorf für alle drei reservieren", /^(?!.*Testdorf.*Testdorf)/u], [F, "linus holt cleo ab fr hanau trag als neue fahrt ein", /Mitfahrer Cleo Musterfeld, am 25/u], [P, "bitte Hanau Ost als baustelle erfassen und an den auftrag A-9010 hängen", /Hanau Ost, A-Nummer A-9010/u],
  [P, "Hanau fertig, Projekt zu", /^Schließ die Baustelle Hanau ab$/u], [P, "Nimm die Variante für Hanau an", /für Hanau/u], [P, "Erstell ein neues Projekt: Fulda Nord, Kunde Probe Gleis AG, Nummer P-77", /Kunde Probe Gleis AG, Nummer P-77/u], [P, "schließ A-9004 ab, da kommt nix mehr", /A-9004/u],
  [U, "Quartier erfassen Probeheim", /^Leg eine neue Unterkunft in Probeheim/u], [U, "leg ma ne neue Bude an in Testdorf, fünf Betten", /Testdorf/u],
  [P, "die Nachtsperrung in Testdorf soll unter das Großprojekt Brückensanierung laufen", /^Ordne einen Auftrag aus Testdorf/u], [P, "Diese Auftrag bitte in Projekt Hanau reinmachen.", /^Ordne einen Auftrag dem Projekt Hanau zu/u],
  [P, "nachtrag neu probeheim extra stunde 500 euro", /^Erfasse einen Nachtrag für Probeheim.*500 Euro/u],
])("%s : %s — nichts geht verloren", (d, q, re) => expect(A.satzVon(q, d, { bueroBefehl, unterwegs })).toMatch(re));
it.each([["Zieh Max Muster in ein anderes Zimmer um", /Haus Muster/u], ["Verlängere die Unterkunft von Max Muster", /Haus Muster/u], ["wohnung für vier mann anmieten", /Wohnung Modell/u], ["Schick em Linus d Adress vo dr Wohnung", /Wohnung Modell/u]])("%s : dieses Haus ist nicht genannt", (q, nie) => expect(String(A.satzVon(q, U, { bueroBefehl, unterwegs }))).not.toMatch(nie));
it("wer nicht gemeint ist, kommt nicht dazu", async () => {
  const { nichtsVerloren } = await import("../../modules/assistent/voll1224/nichtsVerloren1226.js"), o = { welt: A.welt, jetzt: A.JETZT };
  expect(nichtsVerloren("fg_neu", "Leg eine Fahrt nach Hanau an, Fahrer Max Muster", "neue fahrt nach hanau, max fährt, arvid nicht", o)).not.toMatch(/Arvid/u); expect(nichtsVerloren("fg_neu", "Leg eine Fahrt nach Hanau an, Fahrer Max Muster", "neue fahrt nach hanau, max statt arvid", o)).not.toMatch(/Arvid/u);
});
it("« Mietrückstand geklärt, Cleo bleibt » ist eine Sache ; wen die App nicht kennt, ersetzt niemand am Steuer", async () => {
  expect(zweiBitten("mietrückstand geklärt, cleo bleibt", { welt: A.welt, jetzt: A.JETZT, kontext: { drole: U }, ordre: () => true })).toBe(null);
  const { nichtsVerloren } = await import("../../modules/assistent/voll1224/nichtsVerloren1226.js"); expect(nichtsVerloren("fg_neu", "Leg eine Fahrt nach Testdorf BÜ an", "wer fährt mit wem mo: waldemar mit arvid nach testdorf", { welt: A.welt, jetzt: A.JETZT })).not.toMatch(/Fahrer Arvid/u);
});
