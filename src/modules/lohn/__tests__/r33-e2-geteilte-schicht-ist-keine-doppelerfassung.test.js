// ============================================================
//  R3.3 · Etappe 2 · Befund 7 (27.10.2026) — der Prüfassistent meldete eine
//  GETEILTE Schicht (06–10 und 14–18 auf derselben Baustelle) als
//  « Doppelte Stunden am selben Tag » (Schwere hoch = blockiert den
//  Monatsabschluss). Die Signatur war Tag|Baustelle|Stunden: zwei
//  verschiedene Schichten mit gleicher Dauer sahen gleich aus.
//
//  Jetzt trägt die Signatur die Plage (von/bis). Die wirklich identische
//  Wiederholung (gleiche Plage) bleibt « hoch ».
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnZeilenAus, lohnAnomalien } from "../pruefassistent.js";

const TAG = new Date(2026, 10, 3);
const row = (id, von, bis, netMin) => ({ id, name: "Zoe", baustelle: "Speyer Bf", date: TAG, von, bis,
  L: { netMin, von, bis, rate: 15 } });
const anomalienFuer = (rows) => {
  const zeilen = lohnZeilenAus({ res: { rows: [{ maId: "m1", name: "Zoe", netMin: 480, brutto: 120, rows }] }, sd: { mitarbeiter: [{ id: "m1", name: "Zoe" }] } });
  return lohnAnomalien(zeilen).map((a) => a.typ);
};

describe("R3.3 E2 · geteilte Schicht ≠ Doppelerfassung", () => {
  it("die Schicht trägt ihre Plage", () => {
    const z = lohnZeilenAus({ res: { rows: [{ maId: "m1", name: "Zoe", netMin: 240, brutto: 60, rows: [row("a", "06:00", "10:00", 240)] }] }, sd: { mitarbeiter: [] } });
    expect(z[0].schichten[0]).toMatchObject({ von: "06:00", bis: "10:00", stunden: 4 });
  });
  it("06–10 und 14–18, gleiche Baustelle: keine doppelte_stunden", () => {
    expect(anomalienFuer([row("a", "06:00", "10:00", 240), row("b", "14:00", "18:00", 240)])).not.toContain("doppelte_stunden");
  });
  it("zweimal 06–10: doppelte_stunden bleibt", () => {
    expect(anomalienFuer([row("a", "06:00", "10:00", 240), row("b", "06:00", "10:00", 240)])).toContain("doppelte_stunden");
  });
});
