// Revue 11.11 (A.l-pdf) · FAUTE : un titre de document long (« Dokumentation —
// <Baustelle> … ») est posé aligné à droite SANS mesure dans le bandeau : il
// sort de la feuille par la gauche (x < 0) et passe sur la marque ; le
// sous-titre long passe lui aussi sur « JOSAN-BAHNBETRIEB ».
import { describe, it, expect } from "vitest";
import { neuesDokument, textBlock } from "../dokument.js";
import { seiten } from "./_pdfLesen.js";

const TITEL = "Dokumentation — Baustelle Gleiserneuerung Hauptbahnhof Nord Abschnitt 4 bis 7 Nachtschicht";
const UNTER = "Zeitraum 01.11.2026 – 30.11.2026 · Abteilung Verwaltung und Disposition und Lager und Fuhrpark und Werkstatt";

describe("PDF · le bandeau garde le titre dans sa place", () => {
  for (const querformat of [false, true]) it(`titre et sous-titre longs (${querformat ? "paysage" : "portrait"})`, async () => {
    const [s] = await seiten(neuesDokument({ titel: TITEL, untertitel: UNTER, bloecke: [textBlock("x")], querformat }));
    const band = s.items.filter((i) => i.y > s.H - 58);
    const marke = band.find((i) => i.s === "JOSAN-BAHNBETRIEB");
    const claim = band.find((i) => i.s.startsWith("Einsatzplanung"));
    expect(marke && claim).toBeTruthy();
    const rand = Math.max(marke.x + marke.w, claim.x + claim.w);
    const rechts = band.filter((i) => i !== marke && i !== claim);
    expect(rechts.length).toBe(2);
    for (const r of rechts) {
      expect(r.x, `« ${r.s.slice(0, 30)} » passe sur la marque`).toBeGreaterThan(rand + 4);
    }
    // le début du titre reste lisible (on réduit, puis on coupe par la fin avec « … »)
    expect(rechts.some((r) => r.s.startsWith("Dokumentation — Baustelle"))).toBe(true);
  });

  it("un titre court sort au corps d'avant (13 pt), entier", async () => {
    const [s] = await seiten(neuesDokument({ titel: "Lohn-Monat", bloecke: [textBlock("x")] }));
    const t = s.items.find((i) => i.s === "Lohn-Monat");
    expect(t).toBeTruthy();
    expect(Math.round(t.h)).toBe(13);
  });
});
