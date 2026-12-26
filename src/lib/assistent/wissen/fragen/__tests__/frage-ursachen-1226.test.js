// Z2 · 26.12.2026 : 70 Fragen zu Geld, Kraftstoff und Statistik, blind geschrieben, dann nach Ursache geordnet. Hier steht je Ursache ein anders gesagter Satz.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { frageKlar } from "../../../frageKlar1226.js"; import { frageStellen } from "../../../faktenraum.js"; import { fragenTuerLaden } from "../tuer.js"; import { _readFromFuerBank } from "../../../../../data/backendFlag.js"; import { schalterLeserSetzen } from "../../../../schalterKarte.js"; import { welt } from "./welt.js"; import { bueroIch } from "../../../../../modules/assistent/voll1224/bueroIch1225.js";
const AN = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan:wochentag_1121": "an" }; beforeAll(async () => { _readFromFuerBank({ ...AN }); schalterLeserSetzen(() => AN); await fragenTuerLaden(); }); afterAll(() => { _readFromFuerBank({}); schalterLeserSetzen(null); });
const frag = (q, drole = "chefin") => { const e = frageStellen(q, { drole, person: { name: "Muster Büro" } }, welt()); return { id: (e.frageStand || {}).id, kopf: (e.antwort || {}).kopf || "", zeilen: ((e.antwort || {}).zeilen || []).map((z) => z.text) }; };
describe("falsche Klasse", () => {
  it.each([["Hat man Max Muster gestern das Tanken verboten?", "fuel-f9"], ["Beim Diesel, muss ich da auf etwas aufpassen?", "fuel-f5"], ["Was müssen die Kunden noch bezahlen?", "wi-f10"], ["Welcher Kunde bringt am wenigsten?", "wi-f13"], ["Wie steht die Firma finanziell da?", "wi-f34"], ["Was kostet der Sprit je Baustelle?", "fuel-f4"], ["Wohin geht am meisten Geld weg?", "wi-f35"], ["Wie viel Prozent vom Umsatz sind die Löhne?", "wi-f35"]])("%s", (q, id) => expect(frag(q).id).toBe(id));
  it("ein Kunde ohne Rechnung : nie die Rechnungen der anderen", () => expect(frag("Bei der Tannhof GmbH, ist da noch was offen?").kopf).toBe("Für Tannhof GmbH ist keine Rechnung eingetragen."));
  it("die Leitung wartet auf die Blätter der anderen, nicht auf ihre eigenen", () => { const o = { ich: "Muster Büro", bekannt: false }; expect(bueroIch("Welche Nachweise fehlen mir für KW 50?", { drole: "chefin", ...o })).toBeFalsy(); expect(bueroIch("Welche meiner Nachweise fehlen mir?", { drole: "teamleiter", ...o })).toBeTruthy(); });
});
describe("falsche Zeit", () => {
  it.each([["Ist das Material billiger geworden als im September, im Oktober mein ich", "⇢wi-f35 Materialkosten September gegen Oktober"], ["Ist Gleis Beispiel günstiger geworden als letzten Monat", "⇢wi-f35 Kosten Gleis Beispiel diesen Monat gegen letzten Monat"], ["Sind die Hotels teurer geworden seit August", "⇢wi-f35 Unterkunftskosten je Monat seit August"]])("%s", (q, soll) => expect(frageKlar(q, { drole: "chefin" })).toBe(soll));
  it.each(["Warum ist der Sprit teurer als im letzten Monat?", "Ist der Liter Diesel teurer als letzten Monat?", "Hat Max Muster mehr Lohn als letzten Monat?"])("bleibt, wie es ist : %s", (q) => expect(frageKlar(q, { drole: "chefin", namen: ["Max Muster"] })).toBe(q));
  it("der Sommer ist Juni bis August", () => expect(frag("Was haben wir im Sommer verdient?").kopf).toMatch(/^Juni 2026 bis August 2026/u));
  it("« als letztes Jahr » ist ein Vergleich, keine Reihenfolge", () => expect(frag("Haben wir mehr Umsatz als letztes Jahr?").kopf).toMatch(/^Umsatz: /u));
});
describe("zu ungenau", () => {
  it("zwei Zahlen, jeder Monat für sich", () => { const a = frag("Umsatz und Gewinn der letzten drei Monate nebeneinander"); expect(a.zeilen).toHaveLength(3); expect(a.zeilen[0]).toMatch(/^September 2026: Umsatz .*Gewinn/u); });
  it("nach der Baustelle gefragt, nicht nach der Person", () => expect(frag("Auf welcher Baustelle waren die meisten Schichten?").kopf).toMatch(/Bahnhof Muster/u));
});
