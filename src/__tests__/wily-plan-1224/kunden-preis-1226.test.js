// A1 26.12.2026 : der Preis je Kunde und Funktion, wie auf dem Schirm « Preiskatalog je Kunde ». Erfundene Namen und Beträge.
import { beforeEach, describe, expect, it, vi } from "vitest";
const MEM = vi.hoisted(() => ({ kat: {}, ruf: [] }));
vi.mock("../../modules/assistent/voll1224/projektHilfe.js", async (o) => ({ ...(await o()), lies: async (k) => (k === "state:kundenkataloge" ? MEM.kat : []) }));
vi.mock("../../modules/projekte/repository.js", () => ({ projekteRepository: { katalogSetzen: async (k, c, p, w) => { MEM.ruf.push([k, c, p, w]); const e = { ...(MEM.kat[k] || {}) }; if (p === "") delete e[c]; else e[c] = p; MEM.kat = { ...MEM.kat, [k]: e }; } } }));
const { preisIm, funktionDer, preisSatz, PREIS_FORM, KUNDENPREIS_GESTEN, kundenPreisTueren } = await import("../../modules/assistent/voll1224/kundenPreis1226.js");
const jetzt = new Date("2026-12-26T08:00:00Z"), welt = { data: { stammdaten: { kunden: ["Kunde Eins", "Muster Bau GmbH"] } } }, lesen = (satz, drole = "projektmanager") => KUNDENPREIS_GESTEN[0].lesen({ satz, welt, jetzt, kontext: { drole }, lesen: {} });
beforeEach(() => { MEM.kat = { "Kunde Eins": { 100: 36 } }; MEM.ruf = []; });
describe("der Betrag, wie er gesagt wird", () => {
  it.each([["für 100 SI den Preis 38,50 € je Stunde", "100", 38.5], ["posten ab januar achtunddreißig fuffzig", "", 38.5], ["38 euro 50", "", 38.5], ["achtunddreißig euro", "", 38], ["für 150 den preis 41 euro", "150", 41], ["ab 01.01.2027 auf 40", "", 40], ["setz 100 auf 100 €", "100", 100]])("%s", (s, c, n) => expect(preisIm(s, c)).toBe(n));
  it("zwei Beträge, keiner", () => { expect(preisIm("38 oder 40 euro")).toBeNaN(); expect(preisIm("den preis ändern")).toBe(null); });
  it("die Funktion", () => { expect(funktionDer("stundensatz für nen posten").code).toBe("100"); expect(funktionDer("für 150 den preis 41 euro").code).toBe("150"); expect(funktionDer("den preis auf 100 €")).toBe(null); });
});
describe("vom freien Satz zur Karte", () => {
  it("der Satz aus der Prüfung", () => { const s = preisSatz("stundensatz für nen posten bei kunde eins ab januar achtunddreißig fuffzig", "Kunde Eins"); expect(s).toBe("Trag beim Kunden Eins für 100 SI den Preis 38,5 € je Stunde ein ab januar"); expect(s).toMatch(PREIS_FORM); });
  it("sagt der Kunde den Betrag, ist es einer", () => expect(preisSatz("kunde eins will für 100 SI den preis 39 euro", "Kunde Eins")).toMatch(PREIS_FORM));
  it.each(["wie hoch ist der stundensatz bei kunde eins", "stundenlohn bei kunde eins erhöhen", "rechnung an kunde eins über 38 euro", "der nachtrag bei kunde eins hat den falschen preis", "Kunde Eins will einen Preis für vier Leute im Februar", "kunde eins fragt nach einem preis für zwei posten", "top drei baustellen nach umsatz bei kunde eins", "drei leute im einsatz bei kunde eins"])("keine Preiskarte : %s", (s) => expect(preisSatz(s, "Kunde Eins")).toBe(null));
});
describe("die Karte", () => {
  it("zeigt alt und neu, und ändert nichts", async () => { const r = await lesen("Trag beim Kunden Eins für 100 SI den Preis 38,50 € je Stunde ein"); expect(r.halt).toBeUndefined(); expect(r.zeilen).toEqual([["Kunde", "Kunde Eins"], ["Funktion", "100 SI"], ["Bisher", "36,00 €"], ["Preis je Stunde", "38,50 €"]]); expect(MEM.ruf).toEqual([]); });
  it("ein späterer Beginn wird nie sofort eingetragen", async () => { const r = await lesen("Trag beim Kunden Eins für 100 SI den Preis 38,50 € je Stunde ein ab januar"); expect(r.halt).toContain("gilt sofort"); expect(r.schritt).toBeUndefined(); expect(r.weiter.vorschlaege[0].frage).toContain("Erinnere mich am 01.01.2027"); });
  it("fragt nach, was fehlt", async () => { expect((await lesen("Trag beim Kunden Eins den Preis 38,50 € je Stunde ein")).halt).toContain("Für welche Funktion"); expect((await lesen("Trag beim Kunden Unbekannt für 100 SI den Preis 38 € ein")).halt).toContain("Welcher Kunde"); expect((await lesen("Trag beim Kunden Eins für 100 SI den Preis ? € je Stunde ein")).halt).toContain("Welcher Preis"); });
  it("nur wer Projekte bearbeitet", async () => expect((await lesen("Trag beim Kunden Eins für 100 SI den Preis 38 € ein", "kraftstoff")).halt).toContain("darf das nicht"));
  it("Ja, dann zurück", async () => {
    const r = await lesen("Trag beim Kunden Eins für 100 SI den Preis 38,50 € je Stunde ein"), t = kundenPreisTueren(); expect((await t.kundenPreis1226(r.schritt.args)).ok).toBe(true); expect(MEM.kat["Kunde Eins"][100]).toBe(38.5);
    expect((await t.kundenPreis1226Zurueck(r.schritt.args)).ok).toBe(true); expect(MEM.kat["Kunde Eins"][100]).toBe(36);
  });
  it("neuer Preis : zurück nimmt ihn ganz weg", async () => { const r = await lesen("Trag bei Kunde Muster Bau GmbH für 150 SA den Preis 41 € je Stunde ein"), t = kundenPreisTueren(); await t.kundenPreis1226(r.schritt.args); expect(MEM.kat["Muster Bau GmbH"][150]).toBe(41); await t.kundenPreis1226Zurueck(r.schritt.args); expect(MEM.kat["Muster Bau GmbH"][150]).toBeUndefined(); });
  it("inzwischen geändert : nichts wird überschrieben ; ohne Recht : nichts", async () => {
    const r = await lesen("Trag beim Kunden Eins für 100 SI den Preis 38,50 € je Stunde ein"), t = kundenPreisTueren(); MEM.kat = { "Kunde Eins": { 100: 37 } }; const x = await t.kundenPreis1226(r.schritt.args); expect(x.ok).toBeFalsy(); expect(MEM.ruf).toEqual([]);
    MEM.kat = { "Kunde Eins": { 100: 36 } }; expect((await t.kundenPreis1226({ ...r.schritt.args, profil: "kraftstoff" })).ok).toBeFalsy(); expect(MEM.ruf).toEqual([]);
  });
});
