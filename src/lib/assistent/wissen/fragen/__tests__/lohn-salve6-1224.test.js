// A5 · JOSAN, LOHN, SECHSTE SALVE (24.12.2026) : zwanzig neue Sätze in der montierten App, fünf daneben. Erfundene Namen und Beträge.
import { describe } from "vitest";
import { jede } from "./hilfe-neu-1224.js";

describe("Lohn, sechste Salve", () => {
  jede("lohn", [
    ["Wie viel haben wir im November an Löhnen gezahlt?", "lohn-f14", "November 2026"], ["Wer verdient unter Mindestlohn?", "koo-f7", "Mindestlohn"],
    ["Wie viele Überstunden hat Max Muster?", "lohn-f14", "Max Muster"], ["Zahl Max Muster die Überstunden aus", "koo-f7", "Überstunden auszahlen"],
  ]);
});
