// A5 · JOSAN, LOHN, FÜNFTE SALVE (24.12.2026) : fünfundzwanzig neue Sätze in der montierten App, zwölf daneben. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { jede, frag, id, text, W } from "./hilfe-neu-1224.js";
import { schriftlich } from "../../../gesprochen.js";

describe("Lohn, fünfte Salve", () => {
  jede("lohn", [
    ["Wie viel zahlen wir im November aus?", "lohn-f14", "November 2026"], ["Hat jeder seinen Lohn bekommen?", "lohn-f16", ""], ["Was muss ich vor dem Abschluss noch machen?", "lohn-f2", ""],
    ["Wie viel Kraftstoff wird Max Muster abgezogen?", "lohn-f14", "Max Muster"], ["Wer hat einen Schaden vom Lohn abgezogen bekommen?", "lohn-f14", ""],
    ["Wie viele Feiertage hat der Dezember?", "lohn-f22", "Dezember 2026: 2 Feiertage"], ["Welche Feiertage gibt es im November?", "lohn-f22", "November 2026"],
    ["Was verdient ein Sicherungsposten?", "koo-f7", "Was eine Funktion verdient"],
  ]);
  it("den Stundensatz einer Person bekommt, wer den Bildschirm « Stundenlöhne » hat ; die anderen nicht", () => {
    const t = text(frag("lohn", "Wie hoch ist der Stundensatz von Max Muster?")); expect(t).toContain("17,50 € je Stunde"); expect(id(frag("lohn", "Wie hoch ist der Stundensatz von Max Muster?"))).toBe("lohn-f17");
    for (const d of ["einsatzleiter", "verwaltung", "qm", "unterkunft"]) { const r = frag(d, "Wie hoch ist der Stundensatz von Max Muster?"); expect(r && r.refus ? "" : (r && text(r)) || "", d).not.toMatch(/je Stunde/); }
  });
  it("« Wer hat noch offene Ist-Zeiten? » und « Welche Monate sind noch offen? » bekommen ihre Antwort, nicht einen Verweis", () => {
    expect(text(frag("lohn", "Wer hat noch offene Ist-Zeiten?"))).not.toMatch(/Frag bitte/); expect(schriftlich("Welche Monate sind noch offen?", W, "lohn")).toMatch(/Monatsabschluss/);
  });
});
