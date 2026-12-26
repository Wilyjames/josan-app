// A4, 26.12.2026 — Les ratés des nouveaux poids (POIDS-27d948a492a, classes B, C et D de A4), par cause et avec des phrases à moi. Tout est inventé.
import { it, expect, vi, describe } from "vitest";
import * as A from "./a4-welt-1225.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "smart.staffelstab_lage": "ein" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { mundAmt } = await import("../../modules/assistent/voll1224/mundAmt1225.js"), { hausFrei, hausFrage } = await import("../../modules/assistent/voll1224/hausFrei1226.js");
const F = "fahrgemeinschaft", U = "unterkunft", P = "projektmanager", o = (d) => ({ welt: A.welt, jetzt: A.JETZT, kontext: { drole: d }, drole: d });
schalterLeserSetzen(() => KARTE);
describe("der Auftrag oder die Frage kommt an", () => {
  it.each([
    [F, "wirf die cleo aus der fahrt am montag, die nimmt den zug", /^Nimm Cleo Musterfeld am 28\.12\.2026 aus der Fahrgemeinschaft/u], [F, "streich den linus aus dem wagen morgen", /^Nimm Linus Tannreich .*aus der Fahrgemeinschaft/u],
    [F, "leg die beiden autos nach testdorf am dienstag zusammen, passt das in bus 6", /^⇢fg-f10 .*Testdorf.*29\.12\.2026.*zusammenlegen/u], [F, "wer von den leuten am samstag hat keinen führerschein", /^⇢fz-f4 /u],
    [F, "fährt arvid am donnerstag oder ist der noch krank gemeldet", /^⇢plan-f17 .*Arvid Brachfeld am 31\.12\.2026/u], [U, "kommt oda montag wieder oder ist sie noch krank", /^⇢plan-f17 .*Oda Leerstein/u],
    [U, "Elif soll ab dem 4. Januar ein Zimmer in Haus Muster bekommen, zwei Wochen lang", /^Buche eine Unterkunft für Elif Fantasius in Haus Muster ab 04\.01\.2027 bis 17\.01\.2027/u],
    [U, "max und arvid streiten dauernd, steck den arvid in zimmer zwei", /^Leg Arvid Brachfeld in Zimmer 2/u], [U, "arvid schnarcht, leg den cleo in zimmer drei", /^Leg Cleo Musterfeld in Zimmer 3/u],
    [U, "in der wohnung modell tropft der hahn, der vermieter soll das wissen", /^Melde ein Problem in der Wohnung Modell: Hahn tropft$/u], [U, "cleo ist krank und liegt im zimmer, reicht die buchung über das wochenende", /^⇢unt-f8 .*Cleo Musterfeld/u],
    [P, "bei welchen aufträgen fehlt uns der bauleiter", /^⇢frei-f2 .*Ansprechpartner/u], [P, "wie viel prozent ist projekt eins fertig", /^⇢pro-f3 .*Projekt Eins/u], [P, "wie weit ist projekt übung eins, in prozent", /^⇢pro-f3 .*Projekt Übung Eins/u],
    [P, "trag mir für den 12. januar 14 uhr eine besprechung mit infrago ein", /^Erinner mich am 12\.01\.2027 um 14:00 Uhr an: Besprechung mit InfraGo/u], [P, "meeting mit kunde eins am 7. januar um neun, schreib mir das in den kalender", /^Erinner mich am 07\.01\.2027 um 9:00 Uhr an: Meeting mit Kunde Eins/u],
    [P, "Bereite den Kundentermin mit Kunde Eins am 7. Januar vor", /^Bereite den Kundentermin/u],
    [F, "nehmt für hanau mo den kasten, bus 6 ist in der werkstatt", /^(?!.*bekommt den Bus 6).*Fahrt nach Hanau am 28\.12\.2026/u], [F, "für testdorf morgen den kombi 3, bus 6 ist kaputt", /^(?!.*bekommt den Bus 6)/u], [F, "Stell eine Mitnahme nach Übungstal für Dienstag ein, Linus lenkt.", /^Leg eine Fahrt nach Übungstal Tunnel am 29\.12\.2026 an, Fahrer Linus/u],
    [F, "die straße ist gesperrt, stau überall, sag den jungs es dauert", /Verspätung melden|später/u], [U, "piet zieht mo ins haus", /^Buche eine Unterkunft für Piet Entwurf ab 28\.12\.2026/u], [U, "dario zieht di statt mo ein", /^Verschieb den Einzug von Dario Beispiel auf den 29\.12\.2026/u],
    [U, "Schreiben alle Männer in Wohnung: Waschmaschine kaputt.", /^Schreib den Bewohnern .*Waschmaschine kaputt/u], [U, "Ich seh grad das Türschloss der Wohnung Modell klemmt, halt das als Problem fest", /^Melde ein Problem in der Wohnung Modell: Türschloss klemmt/u],
  ])("%s : %s", (d, q, re) => expect(A.satzVon(q, d, { bueroBefehl, unterwegs })).toMatch(re));
});
it.each(["mach ein angebot für kunde zwei, 500 stunden sipo ab april", "angebot anlegen für infrago: sicherung bahnhof, 12000 euro", "Der Kunde Zwei möchte ein Angebot über 300 Stunden SiPo", "schreib ein angebot an die fsg über drei wochen absperrung"])("Angebot : %s — ehrlich, mit Knopf", (q) => { const r = mundAmt(q, o(P)); expect(r && r.kopf).toMatch(/Ein Angebot schreibe ich nicht selbst/u); expect(r.chips.length).toBeGreaterThan(1); });
it("was anders gemeint ist, bleibt, was es war", () => {
  for (const [d, q] of [[F, "nimm den schlüssel von cleo aus dem auto"], [F, "wer ist aus der fahrt raus"], [F, "cleo ist krank"], [U, "elif soll in ein anderes zimmer"], [U, "leg arvid und cleo in zimmer drei"], [P, "wann ist der termin mit kunde eins"], [P, "setz das budget von projekt eins um 10 prozent hoch"], [P, "bei auftrag A-9002 fehlt der bauleiter"], [U, "zahlt der vermieter die heizung"]]) { const s = hausFrage(q, o(d)); expect(s, q).toBe(null); }
  for (const [d, q] of [[F, "nimm den schlüssel von cleo aus dem auto"], [F, "wer ist aus der fahrt raus"], [U, "elif soll in ein anderes zimmer"]]) expect((hausFrei(q, o(d)) || {}).id || "", q).not.toMatch(/fg_weg|uk_buchen/u);
  for (const q of ["Welche Angebote sind offen?", "Schick das Angebot an InfraGo raus"]) expect((mundAmt(q, o(P)) || {}).kopf || "").not.toMatch(/schreibe ich nicht selbst/u);
});
it("ein Ort, den der Plan nicht kennt, steht im Satz ; ein Name, ein Tag oder « früh » ist kein Ort", () => {
  const s = (q) => A.satzVon(q, F, { bueroBefehl, unterwegs });
  expect(s("neue fahrt mo fulda, ida fährt, bus 5, cleo und enno mit")).toMatch(/nach Fulda .*Fahrer Ida .*Mitfahrer Cleo Musterfeld und Enno Sandmark/u);
  for (const q of ["neue fahrt mo früh, ida fährt, bus 5", "neue fahrt montag, ida fährt, cleo mit"]) expect(s(q), q).not.toMatch(/nach (?:Früh|Montag|Ida)/u);
});
it("die Erinnerung heißt, wie sie gesagt wurde, ohne « An: »", async () => {
  const { wacheAusSatz } = await import("../../lib/assistent/wacheSatz.js");
  expect(wacheAusSatz("Erinner mich am 12.01.2027 um 14:00 Uhr an: Besprechung mit InfraGo", { baustellen: [], jetzt: A.JETZT }).text).toBe("Besprechung mit InfraGo"); expect(wacheAusSatz("Erinner mich morgen um 9 Uhr an den Anruf", { baustellen: [], jetzt: A.JETZT }).text).toBe("Denk an den Anruf");
});
it("« klemmt » an einer Tür ist kein Unfall ; an einer Hand bleibt es einer", async () => {
  const { notfallStufe } = await import("../../modules/assistent/notfall1225.js");
  for (const q of ["das türschloss der wohnung modell klemmt", "Schluss mit Zusteigen beim Kasten 1, da klemmt schon das Gepäck.", "das fenster im bad klemmt"]) expect(notfallStufe(q), q).toBeFalsy();
  for (const q of ["bruno klemmt die hand im tor", "linus ist mit dem finger im türschloss eingeklemmt", "das fenster klemmt und bruno hat sich die hand eingeklemmt", "das gepäck klemmt ihm das bein ein"]) expect(notfallStufe(q), q).toBeTruthy();
});
