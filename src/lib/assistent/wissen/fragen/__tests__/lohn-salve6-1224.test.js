// A5 · JOSAN, LOHN, SECHSTE SALVE (24.12.2026) : zwanzig neue Sätze in der montierten App, fünf daneben. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { jede, frag, text } from "./hilfe-neu-1224.js";

describe("Lohn, sechste Salve", () => {
  jede("lohn", [
    ["Wie viel haben wir im November an Löhnen gezahlt?", "lohn-f14", "November 2026"], ["Wer verdient unter Mindestlohn?", "lohn-f23", "Mindestlohn von 13,90"],
    ["Wie viele Überstunden hat Max Muster?", "lohn-f14", "Max Muster"],
    ["Wie steht das Arbeitszeitkonto von Max Muster?", "lohn-f8", "Auf dem Arbeitszeitkonto von Max Muster stehen 2 Std., vorher 12 Std."], ["Wie viele Minusstunden hat Max Muster im November?", "lohn-f8", "Max Muster"],
    ["Was fehlt noch bei Beispiel Ben im November?", "lohn-f16", "noch nicht freigegeben"],
    ["Nimm die Zukunft aus dem Monat", "lohn-f8", "Die Zukunft ist schon draußen"], ["Zählt die Zukunft schon mit?", "lohn-f8", "rechnet nur bis heute"],
    ["Zeig die AZK-Abweichungen", "lohn-f8", "Bei 1 Person weicht das Arbeitszeitkonto mehr als 20 Stunden ab"],
    ["Wer hat Minusstunden?", "lohn-f8", "1 Person liegt unter dem Soll"], ["Wer liegt unter dem Soll?", "lohn-f8", "1 Person liegt unter dem Soll"], ["Zeig mir die Arbeitszeitkonten", "lohn-f8", "2 Personen haben Stunden auf dem Arbeitszeitkonto"],
  ]);
  it("ein Profil ohne den Lohn-Monat bekommt das Konto nicht", () => { for (const d of ["einsatzleiter", "unterkunft", "qm"]) { const r = frag(d, "Wie steht das Arbeitszeitkonto von Max Muster?"); expect(r && r.refus ? "" : (r && text(r)) || "", d).not.toMatch(/Arbeitszeitkonto von Max Muster stehen/); } });
});
