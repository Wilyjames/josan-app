// WILY · DIE ANTWORT ZUERST (A5, 25.12.2026) : sechzig Fragen im Büro, gegen den Schirm gelesen. Was falsch oder umständlich war, steht hier. Erfundene Welt (welt.js).
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { frageStellen } from "../../../faktenraum.js"; import { formulieren } from "../../../formulierung.js"; import { eigeneFrage } from "../../../freieSaetze1225.js"; import { fragenTuerLaden } from "../tuer.js"; import { _readFromFuerBank } from "../../../../../data/backendFlag.js"; import { welt } from "./welt.js"; import { hausEinsetzen } from "../../../gesprochenHausFahrt1224.js"; import { istAenderungsauftrag } from "../../../auftragOffen1224.js"; import { hausFahrtOrdre } from "../../../../../modules/assistent/hausFahrtOrdre1224.js";
beforeAll(async () => { _readFromFuerBank({ "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan:wochentag_1121": "an" }); await fragenTuerLaden(); }); afterAll(() => _readFromFuerBank(null));
const frag = (q, drole) => frageStellen(eigeneFrage(q, null, drole) || q, { drole, person: { name: "Muster Büro" } }, welt()), kopf = (q, d) => frag(q, d).antwort.kopf;
describe("Antworten im Büro", () => {
  it("lnb : « bereit für die Rechnung » und « welche fehlen » meinen Leistungsnachweise", () => {
    expect(eigeneFrage("was ist bereit für die rechnung", null, "lnb")).toMatch(/^⇢ln-f12 /); expect(eigeneFrage("welche fehlen für letzte woche", null, "lnb")).toMatch(/^⇢ln-f1 /);
    expect(kopf("welche fehlen für letzte woche", "lnb")).toMatch(/^KW 50 .*Leistungsnachweise/); expect(eigeneFrage("welche leute fehlen noch", null, "lnb")).toBe(null); expect(eigeneFrage("welche fehlen noch", null, "lohn")).toBe(null);
  });
  it("« wer hat getankt » nennt alle, nicht nur den Ersten", () => expect(kopf("wer hat diesen monat getankt", "kraftstoff")).toContain("3 Personen haben getankt, zusammen für 105,00 €"));
  it("« wer ist frei » : die Freien stehen vor den Eingeplanten ; « wer arbeitet » bleibt umgekehrt", () => {
    const folge = (q) => formulieren(frag(q, "einsatzleiter"), "de").saetze.map((s) => s.block).filter((b) => b === "frei" || b === "eingeplant");
    const f = folge("wer ist morgen frei"); expect(f[0]).toBe("frei"); expect(f).toContain("eingeplant"); const a = folge("Wer arbeitet morgen und wer nicht?"); if (a.length) expect(a[0]).toBe("eingeplant");
  });
  it("ein Haus ohne Schlüssel wird beim Namen genannt", () => expect(kopf("Wer hat den Schlüssel von Haus Muster?", "unterkunft")).toBe("Für Haus Muster ist kein Schlüssel eingetragen."));
  it("« welches haus » meint nie das eine Haus, das so heißt ; « im haus » schon", () => {
    const H = ["Haus Übungsblick", "Pension Probe"]; expect(hausEinsetzen("welches haus läuft bald aus", H)).toBe("welches haus läuft bald aus"); expect(hausEinsetzen("wer ist im haus", H)).toBe("wer ist im Haus Übungsblick");
  });
  it("« fährt … heute », « schläft … » sind Fragen, « fahr … » nicht", () => { for (const q of ["fährt max muster morgen", "schläft ben heute im haus", "arbeitet ben morgen"]) expect(istAenderungsauftrag(q), q).toBe(false); });
  it("« in Ordnung » heißt mehr als bestätigt", () => {
    expect(kopf("welche fahrt ist nicht in ordnung", "fahrgemeinschaft")).toBe("In den nächsten 7 Tagen: 1 von 1 Fahrt hat ein Problem."); expect(kopf("haben alle die fahrten bestätigt", "fahrgemeinschaft")).toContain("Ja, die Fahrt ist bestätigt");
  });
  it("Jahr, Monat und Sprit : die Zeit der Frage zählt", () => {
    expect(kopf("was kosten alle häuser im jahr", "unterkunft")).toBe("Im Jahr kostet die Unterkunft 12.000,00 €, bei der Miete von heute."); expect(kopf("wie teuer war der sprit im dezember", "kraftstoff")).toBe("Dezember 2026, bis heute: Getankt für 105,00 €, 3 Mal."); expect(kopf("was fehlt für dezember", "lohn")).toContain("halten den Abschluss auf");
  });
  it("wer eine Fahrt absagt, sagt sie nur für die genannte Person ab", () => {
    const o = (q) => hausFahrtOrdre(q, { welt: welt(), kontext: { drole: "fahrgemeinschaft" } }); expect(o("fahrt max muster morgen absagen")).toBe("Lösch die Fahrt von Max Muster morgen"); expect(o("die fahrt fällt morgen aus")).toBe("Lösch die Fahrt morgen");
  });
  it("Tankkarte, bar bezahlt, Karte der Fahrten : ehrlich oder gezeigt, nie « kenne ich nicht »", () => {
    for (const q of ["welche karte hat max muster", "wer hat die karte"]) expect(kopf(q, "kraftstoff"), q).toBe("Eine Liste der Tankkarten führt die App nicht.");
    expect(kopf("wer hat mit karte getankt", "kraftstoff")).toBe("Ob bar, mit Karte oder privat bezahlt wurde, führt die App nicht.");
    expect(kopf("zeig mir die karte", "fahrgemeinschaft")).toContain("1 Fahrt ist eingetragen"); expect(kopf("zeig die route von max muster", "fahrgemeinschaft")).toContain("Max Muster fährt um 05:15 Uhr");
  });
});
