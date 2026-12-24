// Die kurze Nachfrage : was die Antwort davor schon sagt, kommt auf ein Wort zurück ; was sie nicht sagt, wird nicht erfunden.
import { describe, it, expect } from "vitest";
import { nachfrageLesen } from "../relance1224.js";
import { folgeLesen } from "../faden1224.js";
const BELEG = { satz: "Welche Belege fehlen?", stand: { id: "kra-f3" }, kopf: "2 Tankbelege fehlen", zeilen: ["Max Muster: besondere Fahrt, 18.12.2026, fehlt seit 6 Tagen", "Beispiel Ben: besondere Fahrt, 20.12.2026, fehlt seit 4 Tagen"], personen: ["Max Muster", "Beispiel Ben"], orte: [] };
const LN = { satz: "Welche Leistungsnachweise fehlen?", stand: { id: "ln-f2" }, kopf: "2 fehlen", zeilen: ["Bahnhof Muster, Dienstag, 22.12.2026, zuständig: Max Muster", "Gleis Beispiel, Mittwoch, 23.12.2026, zuständig: Beispiel Ben"], personen: ["Max Muster", "Beispiel Ben"], orte: ["Bahnhof Muster", "Gleis Beispiel"] };
const STD = { satz: "Wie viele Stunden?", stand: { id: "plan-f11" }, kopf: "1.000 Std. gearbeitet", zeilen: ["Bahnhof Muster: 472,5 Std.", "Gleis Beispiel: 1.382,5 Std."], personen: [], orte: ["Bahnhof Muster", "Gleis Beispiel"] };
const LEER = { satz: "Welche Nachträge sind offen?", stand: { id: "pro-f4" }, kopf: "Es ist kein Nachtrag offen.", zeilen: [], personen: [], orte: [] };
const kopf = (k, G) => { const r = nachfrageLesen(k, G); return r && (r.f ? r.f.saetze[0].text : `=> ${r.satz}`); };
describe("Nachfrage", () => {
  it.each([
    ["von wem", BELEG, "Max Muster und Beispiel Ben."], ["seit wann", BELEG, BELEG.zeilen[0]], ["von wem denn", LN, "Max Muster und Beispiel Ben."], ["von welcher baustelle", LN, "Bahnhof Muster und Gleis Beispiel."],
    ["wer ist dafür zuständig", LN, "Zuständig sind Max Muster und Beispiel Ben."], ["welche noch", LN, "Das sind alle 2, die ich dazu gelesen habe:"], ["Welche Baustelle hatte die meisten", STD, "Gleis Beispiel: 1.382,5 Std."], ["welche hatte die wenigsten", STD, "Bahnhof Muster: 472,5 Std."],
    ["wie hoch sind die", LEER, "Es ist kein Nachtrag offen."], ["von wem", STD, "In der Antwort davor steht dazu keine Person."], ["seit wann", STD, "In der Antwort davor steht dazu kein Datum."],
    ["Wann muss er zum TÜV", { ...LEER, kopf: "Bus 6 fährt mit Max Muster.", stand: { id: "fz-f2", fahrzeug: "bus 6" } }, "=> Wann muss der Bus 6 zum TÜV?"], ["was kostet das", { ...LEER, kopf: "5 Betten", stand: { id: "unt-f1" } }, "=> Was kosten die Unterkünfte?"], ["was kostet das", { ...LEER, kopf: "Haus", stand: { id: "unt-f3", haus: "Haus Rose" } }, "=> Was kostet Haus Rose?"],
    ["wann kommt sie zurück", { ...LEER, kopf: "x", stand: { id: "mat-f1" } }, "=> Welche Rückgaben sind offen?"], ["welche noch", { ...LEER, kopf: "Der TÜV gilt bis 24.03.2027.", stand: { id: "fz-f3" } }, "Das war alles, was ich dazu gelesen habe."], ["wer arbeitet morgen", LN, null], ["was kostet eine Unterkunft in Bahnhof Muster", LN, null], ["von wem", null, null],
  ])("%s", (k, G, soll) => { expect(kopf(k, G)).toBe(soll); });
  it("im Gespräch : « Und von wem? », « Und welche noch? » ; ein Auftrag, der wartet, geht vor", () => {
    const o = { woerter: { personen: ["Max Muster", "Beispiel Ben"], baustellen: [] }, jetzt: new Date("2026-12-24T19:30:00Z"), drole: "kraftstoff" };
    expect(folgeLesen("Und von wem?", BELEG, o).f.saetze[0].text).toBe("Max Muster und Beispiel Ben."); expect(folgeLesen("Und welche noch?", BELEG, o).f.saetze).toHaveLength(3); expect(folgeLesen("Und von wem?", BELEG, { ...o, auftragOffen: true })).toBeNull();
  });
});
it("« Wer ist morgen in meinem Team? » im Büro : wer morgen arbeitet", async () => { const { frag, id } = await import("./hilfe-neu-1224.js"); for (const d of ["teamleiter", "einsatzleiter"]) expect(id(frag(d, "Wer ist morgen in meinem Team?")), d).toBe("plan-f1"); expect(id(frag("chefin", "Zeig mir die Kosten im November 2026"))).toBe("wi-f9"); expect(id(frag("chefin", "Was kosten die Baustellen im November?"))).toBe("wi-f15"); });
