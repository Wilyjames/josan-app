// AUDIT 10.11.2026 · LOHN m1 — Monatsabschluss : « Alle Stunden bestätigt · 24 offen » disait
// « Nicht bestätigte Stunden werden bezahlt », alors que « Nur bestätigte Stunden zählen » est actif et
// que le Lohn-Monat les exclut. ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { abschlussPruefung } from "../logic.js";

const e = { id: "e1", date: new Date(2026, 10, 3), wirk: { zaehlt: false }, unbestaetigt: true, block: 0, tag: 1, weekTag: "KW45" };
const punkt = (r) => r.punkte.find((p) => p.id === "bestaetigt");

describe("Lohn m1 · le point « bestätigt » dit ce que fait la paie", () => {
  it("① « nur bestätigt » actif : les heures non confirmées ne sont PAS payées", () => {
    const p = punkt(abschlussPruefung({ einsaetze: [e], statusMap: new Map(), monat: "2026-11", nurBestaetigt: true }));
    expect(p.offen).toBe(1);
    expect(p.hinweis).toMatch(/werden nicht bezahlt/);
  });
  it("② sans le paramètre : la carte des confirmations (posée seulement si l'option est active) suffit", () => {
    expect(punkt(abschlussPruefung({ einsaetze: [e], statusMap: new Map(), monat: "2026-11" })).hinweis).toMatch(/nicht bezahlt/);
  });
  it("③ option coupée : l'ancien avertissement, qui est alors vrai", () => {
    expect(punkt(abschlussPruefung({ einsaetze: [e], statusMap: null, monat: "2026-11", nurBestaetigt: false })).hinweis).toMatch(/werden bezahlt, ohne/);
  });
});
