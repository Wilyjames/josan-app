// M2.audit-verwaltung · AV-18 (ancien audit VT2609 app-befunde #64, ENCORE PRÉSENTE sur 32i) — BANC .ROUGE.
// Faute : src/legacy/App.jsx:3825-3827 EIGENE_VERLAUF_DOMAENEN.verwaltung = ["verwaltung","antraege","dateien"],
// alors que « mitarbeiter_entfernt » s'écrit en domaene "stammdaten" (App.jsx:~18681) : la Verwaltung ne relit
// pas dans son journal le geste le plus lourd de son métier.
// ATTENDU APRÈS CORRECTION : le domaine stammdaten fait partie du journal propre de la Verwaltung.
// (Banc de texte source, comme l'ancienne mesure.) Ne joue que sur demande : VERW_ROUGE=1.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-18 .rouge — journal Verwaltung sans le domaine stammdaten", () => {
  it("EIGENE_VERLAUF_DOMAENEN.verwaltung contient « stammdaten »", () => {
    const src = readFileSync("src/legacy/App.jsx", "utf8");
    expect(src).toMatch(/logEreignis\(\{domaene:"stammdaten",aktion:"mitarbeiter_entfernt"/);   // témoin : le geste s'écrit bien là
    const m = src.match(/export const EIGENE_VERLAUF_DOMAENEN=\{\s*verwaltung:(\[[^\]]*\])/);
    expect(m).toBeTruthy();
    expect(JSON.parse(m[1])).toContain("stammdaten");   // ROUGE aujourd'hui
  });
});
