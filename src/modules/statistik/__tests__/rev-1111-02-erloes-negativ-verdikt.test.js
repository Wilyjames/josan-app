// rev-statistik D2 (11.11.2026) — TRANCHÉ (délégation de le propriétaire du 10.11) : un
// chantier dont l'Erlös est NÉGATIF (Gutschrift seule) et qui a des coûts garde
// son verdict d'aujourd'hui : ni « Defizit », ni « Erlös fehlt », compté « ohne
// Bewegung » au Cockpit. Le Rentabilität et le GF-Cockpit disent la même chose.
// Ce banc fige ce choix pour qu'un changement soit une décision, pas un effet de bord.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../logic.js";
import { baustellenVerdikt } from "../firmenkosten.js";

describe("rev-statistik D2 — Erlös négatif : verdict inchangé, le même sur deux écrans", () => {
  it("Gutschrift −200 €, Kosten 500 € → ni defizit ni erloesFehlt ; Cockpit « ohne Bewegung »", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze: [{ id: "e1", date: "2026-11-03", baustelle: "BS-Gutschrift", kunde: "Kunde Muster", wi: "2026-W45", tag: "Di", wirk: { zaehlt: true } }],
      lohnBy: { e1: 500 }, erloes: { e1: -200 }, periode: "monat", ankerIso: "2026-11-01" });
    const z = res.zeilen.find((r) => r.baustelle === "BS-Gutschrift");
    expect(z.defizit).toBe(false);
    expect(z.erloesFehlt).toBe(false);
    expect(z.marge).toBeNull();
    expect(baustellenVerdikt(res.zeilen)).toEqual({ plus: 0, minus: 0, ohneErloes: 0, ohneBewegung: 1 });
  });
});
