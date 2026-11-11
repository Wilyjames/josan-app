// P055-F3 (parcours 055, part texte) : un refus de correction dans un mois clos
// ne dit pas « Schicht » quand l'objet corrigé est un Antrag. Le cas Schicht
// garde sa phrase (épinglée par d'autres bancs).
import { describe, it, expect } from "vitest";
import { korrekturPruefen } from "../abschluss.js";

describe("P055-F3 · le refus nomme ce qu'on corrige", () => {
  it("un Antrag (Urlaub) dans un mois clos : le refus ne parle pas de Schicht", () => {
    const k = korrekturPruefen({ rolle: "lohn", grund: "x", schichtDatum: "2026-09-10", monatsabschlussBis: "2026-09-30", objekt: "Antrag" });
    expect(k.erlaubt).toBe(false);
    expect(k.fehler.join(" ")).not.toMatch(/Schicht/);
    expect(k.fehler.join(" ")).toMatch(/abgeschlossenen Monat/);
  });
  it("témoin : une Schicht garde sa phrase", () => {
    const k = korrekturPruefen({ rolle: "lohn", grund: "x", schichtDatum: "2026-09-10", monatsabschlussBis: "2026-09-30" });
    expect(k.fehler[0]).toBe("dieses Profil darf eine abgeschlossene Schicht nicht ändern");
  });
});
