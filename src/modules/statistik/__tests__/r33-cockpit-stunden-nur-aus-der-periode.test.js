// R3.3 Statistik — Baustellen-Pilotage (WirtschaftCockpit): „Kosten je
// Mitarbeiterstunde“ teilte die Kosten DER PERIODE durch die Stunden ALLER
// Zeiten (`geld.all` ungefiltert). Ebenso zählte „N Schichten nicht bestätigt —
// Lohn vorläufig“ unbestätigte Schichten aus anderen Monaten mit.
//
// Rechenbeispiel, Ansicht Monat Oktober 2026, Baustelle A:
//   Kosten Oktober 1.000 €; Stunden: Oktober 10 h, September 90 h.
//   Soll: 1.000 € / 10 h = 100 €/h.   Vorher: 1.000 € / 100 h = 10 €/h.
//   Unbestätigt: 1 Schicht im September, 0 im Oktober → Soll 0 (vorher 1).
//   Ansicht Jahr 2026: 100 h, 1 unbestätigte Schicht.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { einsatzKennzahlenJeBaustelle } from "../wirtschaft.js";

const e = (id, iso, net, extra = {}) => ({ id, baustelle: "A", date: new Date(iso + "T08:00:00"),
  net, wirk: { zaehlt: true }, ...extra });
const einsaetze = [
  e("o1", "2026-10-05", 600),
  e("s1", "2026-09-07", 600), e("s2", "2026-09-08", 600), e("s3", "2026-09-09", 600),
  e("s4", "2026-09-10", 600), e("s5", "2026-09-11", 600), e("s6", "2026-09-14", 600),
  e("s7", "2026-09-15", 600), e("s8", "2026-09-16", 600), e("s9", "2026-09-17", 600, { unbestaetigt: true }),
];

describe("R3.3 Statistik — Stunden und unbestätigte Schichten je Periode", () => {
  it("Monat Oktober: 10 h, keine unbestätigte Schicht → 1.000 € / 10 h = 100 €/h", () => {
    const k = einsatzKennzahlenJeBaustelle({ einsaetze, periode: "monat", anker: new Date("2026-10-20T12:00:00") });
    expect(k.stunden.a).toBe(10);
    expect(k.unbestaetigt.a || 0).toBe(0);
    expect(Math.round(1000 / k.stunden.a * 100) / 100).toBe(100);
  });
  it("Jahr 2026: 100 h, eine unbestätigte Schicht", () => {
    const k = einsatzKennzahlenJeBaustelle({ einsaetze, periode: "jahr", anker: new Date("2026-10-20T12:00:00") });
    expect(k.stunden.a).toBe(100);
    expect(k.unbestaetigt.a).toBe(1);
  });
  it("das Cockpit liest die Kennzahlen mit seiner Periode", () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "WirtschaftCockpit.jsx"), "utf8");
    // c-stat 07 (P038-1, 11.11.2026) : la liste de la période est celle que la porte de la paie a MARQUÉE (lohnPforteMarkiert) — même période, même ancre.
    expect(src).toMatch(/einsatzKennzahlenJeBaustelle\(\{\s*einsaetze:\s*lohnPforteMarkiert\(geld\.all,\s*geld\),\s*periode:\s*ctx\.periode,\s*anker:\s*ctx\.anker/);
  });
});
