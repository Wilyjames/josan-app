// WILY ANTWORTET ZUERST (S2, 25.12.2026) : auf eine Frage öffnet sich kein Schirm.
import { describe, it, expect } from "vitest";
import { istFrage, schirmVonSelbst, willSchirm } from "../antwortZuerst1225.js"; import { ALLE } from "../../../../scripts/wily-tafel-1225/fragen-alltag.mjs";
describe("Schirm von selbst", () => {
  it("nie auf eine der 151 Fragen des Alltags", () => expect(ALLE.filter((s) => schirmVonSelbst(s))).toEqual([]));
  it.each(["Öffne den Wochenplan", "Zeig mir den Plan", "zeig mal die Fahrzeugliste", "Geh zum Lohn-Monat", "Mach den Plan auf", "Kannst du den Plan öffnen?", "Bring mich zu den Rechnungen", "Wechsle zur Unterkunft", "Ruf die Anträge auf", "spring zum 22.12.", "Wochenplan", "Ouvre le plan", "Open the schedule"])("ja : %s", (s) => expect(schirmVonSelbst(s)).toBe(true));
  it.each(["wie geht es der firma", "Zeig mir, wer morgen arbeitet", "zeig mal was am montag los ist", "Was kommt am 27. Dezember auf uns zu", "sag mir wer fehlt", "Wily, was steht an?", "Ist der Plan fertig?", "Wer macht morgen auf?"])("nein : %s", (s) => { expect(istFrage(s)).toBe(true); expect(schirmVonSelbst(s)).toBe(false); });
  it("der umgeschriebene Satz macht aus einer Frage keinen Befehl", () => { expect(schirmVonSelbst("wie geht es der firma", "Öffne die Lage")).toBe(false); expect(willSchirm("Wie geht das?")).toBe(false); });
});
