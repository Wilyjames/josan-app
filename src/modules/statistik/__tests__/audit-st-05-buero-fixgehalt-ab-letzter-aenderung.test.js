// AUDIT-STATISTIK ST-05 (banc ROUGE attendu sur a1f95e4a4)
// Seau « Büro » de la Statistik (firmenkosten.js:100-115) : le Fixgehalt d'un
// MA Büro ne compte qu'À PARTIR du mois de `bueroKonfig[maId].ts` — or `ts`
// est réécrit à CHAQUE `konditionSetzen` (lohn/buero.js:654). Modifier la
// condition en novembre efface de la Statistik Jahr les fixes de janvier à
// octobre, alors que la paie (`bueroLohnMonat`, même konfig) les verse.
import { describe, it, expect } from "vitest";
import { firmenSeaue } from "../firmenkosten.js";
import { bueroLohnMonat } from "../../lohn/buero.js";

const sd = { mitarbeiter: [{ id: "MA-B", name: "Büro Test", eintritt: "2025-01-01" }] };
// Fixgehalt 3000 €/Monat depuis 2025 ; dernière modification (stundenTag) le 03.11.2026.
const bueroKonfig = { "MA-B": { modus: "fix", fixgehalt: 3000, stundenTag: 8, von: "Lohnbüro", ts: "2026-11-03T09:00:00.000Z" } };

describe("ST-05 — Büro-Fixgehalt et date de dernière modification", () => {
  it("Statistik Q3 2026 porte le fixe que la paie verse (3 × 3000 €)", () => {
    const paieQ3 = ["2026-07", "2026-08", "2026-09"]
      .reduce((s, m) => s + ((bueroLohnMonat([], sd, m, bueroKonfig)["MA-B"] || {}).betrag || 0), 0);
    expect(paieQ3).toBe(9000);   // la paie : vert
    const seau = firmenSeaue({ geld: null, sd, einsaetze: [], buero: [], bueroKonfig, periode: "quartal", anker: "2026-08-15" });
    expect(seau.buero).toBe(9000);   // ROUGE : 0
  });
});
