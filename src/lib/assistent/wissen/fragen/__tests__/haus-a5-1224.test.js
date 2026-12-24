// A5 · JOSAN, UNTERKUNFT UND FAHRGEMEINSCHAFT (24.12.2026) : Sätze, die in der montierten App die Übersicht statt der Antwort bekamen, oder keine. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { jede, frag, id, text } from "./hilfe-neu-1224.js";

describe("Unterkunft und Fahrgemeinschaft, wie man fragt", () => {
  jede("unterkunft", [
    ["Wer wohnt in welcher Unterkunft?", "unt-f12", "wohnt in 1 Unterkunft"], ["Welche Unterkunft läuft bald aus?", "unt-f7", "Als Nächstes endet"], ["Wann endet der Mietvertrag?", "unt-f7", "Als Nächstes endet"],
    ["Was kostet die Unterkunft im Monat?", "unt-f10", "für 1 Unterkunft"], ["Welche Angaben fehlen bei den Unterkünften?", "unt-f1", "ist der Bedarf zu klären"], ["Gibt es eine Unterkunft in der Nähe von Hanau?", "unt-f16", "Für Hanau"],
    ["Wie ist die Adresse der Unterkunft von Max Muster?", "unt-f3", "Max Muster wohnt"], ["Kündige die leere Unterkunft", "unt-f15", "noch gebraucht"], ["Welche Unterkünfte haben wir?", "unt-f16", "Insgesamt sind 2 Unterkünfte eingetragen"],
  ]);
  jede("fahrgemeinschaft", [
    ["Wer ist morgen der Fahrer?", "fg-f1", "1 Fahrt ist eingetragen"], ["Welches Auto ist überfüllt?", "fg-f5", "Kein Auto ist überfüllt"], ["Welche Fahrten passen nicht mehr zum Plan?", "fg-f3", "Planänderung"], ["Wie viele Autos brauchen wir morgen?", "fg-f2", "keinen Platz im Auto"],
  ]);
  it("die Adresse des Hauses einer Person steht nur da, wo der Bildschirm Unterkunft im Menü ist", () => {
    expect(text(frag("unterkunft", "Wie ist die Adresse der Unterkunft von Max Muster?"))).toMatch(/Adresse: /); for (const d of ["lohn", "kraftstoff", "material"]) expect((() => { const r = frag(d, "Wie ist die Adresse der Unterkunft von Max Muster?"); return (r && text(r)) || ""; })(), d).not.toMatch(/Adresse: /);
    expect(text(frag("unterkunft", "Wo schläft Max Muster?"))).not.toMatch(/Adresse: /); expect(id(frag("unterkunft", "Wo schläft Max Muster?"))).toBe("unt-f3");
  });
});
