// MOD-KOORDINATION 11.11.2026 · 10 — Entscheid vom 07.10. (logic.js,
// `berichtGemeldetNotifs`: « LIRE N'EST PAS ÊTRE PRÉVENU ») : das QM liest die
// Berichte, bekommt aber keine Glocke je Bericht. Die Glocke des NACHGEREICHTEN
// Anhangs (29.09., älter als der Entscheid) klingelt in Prod weiter bei ihm.
// R6 (rev-koordination 8, 11.11.) : sie dem Bericht anzugleichen NIMMT einem
// Profil eine Glocke — das steht hinter dem Schalter
// `koordination:anhang_glocke_wie_bericht` (Standard AUS).
import { describe, it, expect } from "vitest";
import { berichtAnlageNachgereichtNotifs, berichtGemeldetNotifs, berichtLeser } from "../logic.js";

describe("mod-koordination 10 — die Glocke des nachgereichten Anhangs", () => {
  const b = { id: "B1", abteilung: "kraftstoff", titel: "x", periode: "woche", datum: "2026-09-28" };
  const a = { dateiId: "f1", dateiName: "a.pdf" };
  it("Schalter EIN : das Qualitätsmanagement bekommt keine Glocke für einen nachgereichten Anhang — wie für den Bericht selbst (Entscheid 07.10.)", () => {
    const bericht = berichtGemeldetNotifs(b).map((n) => n.an).sort();
    const anhang = berichtAnlageNachgereichtNotifs(b, a, null, { wieBericht: true }).map((n) => n.an).sort();
    expect(bericht).not.toContain("dispo:qm");
    expect(anhang).toEqual(bericht);
  });
  it("Schalter AUS (Standard) : wie in Prod — jedes Profil, das Berichte liest, bekommt die Glocke", () => {
    const anhang = berichtAnlageNachgereichtNotifs(b, a).map((n) => n.an).sort();
    expect(anhang).toEqual(berichtLeser(null).map((r) => "dispo:" + r).sort());
  });
});
