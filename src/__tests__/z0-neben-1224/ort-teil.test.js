// Z0 · 24.12.2026 — « Musterstadt » meint « Musterstadt Gbf » : im Auftrag « Bereite die Ausgabe … vor » kein « Wily findet … nicht » mehr. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { ortGenannt, unbekannt } from "../../modules/assistent/handelnBueroHilfe.js";
const welt = (orte) => ({ data: { weeks: [{ tag: "KW52", monday: "2026-12-21", blocks: orte.map((o) => ({ titles: [o, o, "", "", "", "", ""] })) }], stammdaten: { mitarbeiter: [{ id: "m1", name: "Enno Sandmark" }] } } });
const W = welt(["Musterstadt Gbf", "Beispielhausen Bf", "Probeheim Strecke"]);
describe("ein Ort steht für seine eine Baustelle", () => {
  it("der ganze Name, oder das erste Wort", () => {
    expect(ortGenannt("Bereite die Ausgabe für Musterstadt Dienstag vor.", W)).toBe("Musterstadt Gbf"); expect(ortGenannt("2 Helme für Enno Sandmark in Beispielhausen Bf", W)).toBe("Beispielhausen Bf"); expect(ortGenannt("in probeheim", W)).toBe("Probeheim Strecke");
  });
  it("ein allgemeines Wort des Namens, ein unbekannter Ort, zwei Baustellen im selben Ort : keine Wahl", () => {
    expect(ortGenannt("Das Material liegt an der Strecke", W)).toBe(null); expect(ortGenannt("für Nirgendheim", W)).toBe(null); expect(ortGenannt("für Musterstadt", welt(["Musterstadt Gbf", "Musterstadt Hbf"]))).toBe(null);
  });
  it("« unbekannt » meldet den Ort nicht mehr, einen fremden Namen weiterhin", () => {
    expect(unbekannt("Bereite die Ausgabe für Musterstadt Dienstag vor.", W)).toBe(null); expect(unbekannt("Bereite die Ausgabe für Nirgendheim vor.", W)).toBe("Nirgendheim"); expect(unbekannt("Bereite die Ausgabe für Enno vor.", W)).toBe(null);
  });
});
