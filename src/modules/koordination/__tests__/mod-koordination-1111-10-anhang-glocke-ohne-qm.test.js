// MOD-KOORDINATION 11.11.2026 · 10 — Entscheid vom 07.10. (logic.js,
// `berichtGemeldetNotifs`: « LIRE N'EST PAS ÊTRE PRÉVENU ») : das QM liest die
// Berichte, bekommt aber keine Glocke je Bericht. Die Glocke des NACHGEREICHTEN
// Anhangs (29.09., älter als der Entscheid) klingelte weiter bei ihm.
import { describe, it, expect } from "vitest";
import { berichtAnlageNachgereichtNotifs, berichtGemeldetNotifs } from "../logic.js";

describe("mod-koordination 10 — die Glocke des nachgereichten Anhangs", () => {
  it("das Qualitätsmanagement bekommt keine Glocke für einen nachgereichten Anhang — wie für den Bericht selbst (Entscheid 07.10.)", () => {
    const b = { id: "B1", abteilung: "kraftstoff", titel: "x", periode: "woche", datum: "2026-09-28" };
    const bericht = berichtGemeldetNotifs(b).map((n) => n.an).sort();
    const anhang = berichtAnlageNachgereichtNotifs(b, { dateiId: "f1", dateiName: "a.pdf" }).map((n) => n.an).sort();
    expect(bericht).not.toContain("dispo:qm");
    expect(anhang).toEqual(bericht);
  });
});
