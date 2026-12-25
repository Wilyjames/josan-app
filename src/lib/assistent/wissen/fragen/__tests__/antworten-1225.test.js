// WILY · DIE ANTWORT ZUERST (A5, 25.12.2026) : sechzig Fragen im Büro, gegen den Schirm gelesen. Was falsch oder umständlich war, steht hier. Erfundene Welt (welt.js).
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { frageStellen } from "../../../faktenraum.js"; import { formulieren } from "../../../formulierung.js"; import { eigeneFrage } from "../../../freieSaetze1225.js"; import { fragenTuerLaden } from "../tuer.js"; import { _readFromFuerBank } from "../../../../../data/backendFlag.js"; import { welt } from "./welt.js";
beforeAll(async () => { _readFromFuerBank({ "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan:wochentag_1121": "an" }); await fragenTuerLaden(); }); afterAll(() => _readFromFuerBank(null));
const frag = (q, drole) => frageStellen(eigeneFrage(q, null, drole) || q, { drole, person: { name: "Muster Büro" } }, welt()), kopf = (q, d) => frag(q, d).antwort.kopf;
describe("Antworten im Büro", () => {
  it("lnb : « bereit für die Rechnung » und « welche fehlen » meinen Leistungsnachweise", () => {
    expect(eigeneFrage("was ist bereit für die rechnung", null, "lnb")).toMatch(/^⇢ln-f12 /); expect(eigeneFrage("welche fehlen für letzte woche", null, "lnb")).toMatch(/^⇢ln-f1 /);
    expect(kopf("welche fehlen für letzte woche", "lnb")).toMatch(/^KW 50 .*Leistungsnachweise/); expect(eigeneFrage("welche leute fehlen noch", null, "lnb")).toBe(null); expect(eigeneFrage("welche fehlen noch", null, "lohn")).toBe(null);
  });
  it("« wer hat getankt » nennt alle, nicht nur den Ersten", () => expect(kopf("wer hat diesen monat getankt", "kraftstoff")).toContain("3 Personen haben getankt, zusammen für 75,00 €"));
  it("« wer ist frei » : die Freien stehen vor den Eingeplanten ; « wer arbeitet » bleibt umgekehrt", () => {
    const folge = (q) => formulieren(frag(q, "einsatzleiter"), "de").saetze.map((s) => s.block).filter((b) => b === "frei" || b === "eingeplant");
    const f = folge("wer ist morgen frei"); expect(f[0]).toBe("frei"); expect(f).toContain("eingeplant"); const a = folge("Wer arbeitet morgen und wer nicht?"); if (a.length) expect(a[0]).toBe("eingeplant");
  });
  it("ein Haus ohne Schlüssel wird beim Namen genannt", () => expect(kopf("Wer hat den Schlüssel von Haus Muster?", "unterkunft")).toBe("Für Haus Muster ist kein Schlüssel eingetragen."));
});
