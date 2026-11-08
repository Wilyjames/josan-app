// ============================================================
//  AUD-D10-308 (S3) — Business-Audit 04.11.2026, lot g3.
//  « Kosten gesamt: 5260,00 € » (Ereignisse) et « GESAMT 5503,40 € /
//  REPARATUR 2830,00 € » (Kfz-Kosten), sans rien pour relier une Reparatur
//  à sa panne : le même coût comptait deux fois dans l'efficacité.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { effizienzDatenJeFahrzeug } from "../../modules/fuhrpark/effizienz.js";
import { kostenAusEreignissen } from "../../modules/statistik/sammler.js";

const F = { id: "fz", kennzeichen: "AUDIT-G3" };
const PANNE = { id: "ev1", fahrzeugId: "fz", typ: "panne", datum: "2026-11-03", kosten: 380.5 };
const REP = { id: "k1", fahrzeugId: "fz", art: "reparatur", betrag: 380.5, datum: "2026-11-04", ereignisId: "ev1" };

describe("AUD-D10-308 · une Reparatur reliée à sa panne ne compte qu'une fois", () => {
  it("efficacité : 380,50 € et non 761 €", () => {
    const d = effizienzDatenJeFahrzeug({ fahrzeuge: [F], ereignisse: [PANNE], kfzKosten: [REP], monat: "2026-11" });
    expect(d.fz.kostenMonat).toBe(380.5);
    const ohne = effizienzDatenJeFahrzeug({ fahrzeuge: [F], ereignisse: [PANNE], kfzKosten: [{ ...REP, ereignisId: null }], monat: "2026-11" });
    expect(ohne.fz.kostenMonat).toBe(761);
  });
  it("Statistik : la même règle (déjà en place)", () => {
    expect(kostenAusEreignissen({ fahrzeuge: [F], ereignisse: [PANNE], kfzKosten: [REP] })).toHaveLength(0);
  });
  it("le formulaire Kfz-Kosten offre le lien vers l'Ereignis", () => {
    const s = readFileSync(join(__dirname, "../../modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
    expect(s).toContain('tt("Gehört zu Ereignis (Panne/Unfall)")');
    expect(s).toMatch(/setForm\(\{ \.\.\.form, ereignisId: e\.target\.value \|\| null/);
    expect(s).not.toContain("Reparaturen fließen zusätzlich");
  });
});
