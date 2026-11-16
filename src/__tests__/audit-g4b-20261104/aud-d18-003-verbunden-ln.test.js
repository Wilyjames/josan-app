// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D18-003 (S3). « Verbunden · 3 von 11 Gruppen
//  gelesen » sur l'Akte : « Leistungsnachweise je KW · nicht gelesen — Diese
//  Quelle wurde dem Schirm nicht mitgegeben ». AkteAnsicht ne passait pas
//  `lnState` à la `welt` ; lnDossiers(welt) rendait null (verbunden.js).
//  Attendu : l'écran lit le LN et le passe ; le groupe est lu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verbundenFuer } from "../../lib/smart/verbunden.js";

const SRC = readFileSync(new URL("../../modules/projekte/components/AkteAnsicht.jsx", import.meta.url), "utf8");
const welt = (extra) => ({ jetzt: "2026-11-04", weeks: [{ tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [] }], ...extra });
const gruppe = (r) => r.gruppen.find((g) => g.titel === "Leistungsnachweise je KW" || g.name === "Leistungsnachweise je KW" || JSON.stringify(g).includes("Leistungsnachweise je KW"));

describe("AUD-D18-003 · le groupe LN de « Verbunden » est lu sur l'Akte", () => {
  it("la règle : sans lnState « nicht gelesen », avec lnState lu", () => {
    const ohne = gruppe(verbundenFuer({ art: "baustelle", name: "AUDIT Bst" }, welt()));
    const mit = gruppe(verbundenFuer({ art: "baustelle", name: "AUDIT Bst" }, welt({ lnState: {} })));
    expect(JSON.stringify(ohne)).toContain("quelle_fehlt");
    expect(JSON.stringify(mit)).not.toContain("quelle_fehlt");
  });
  it("AkteAnsicht passe lnState à la welt de Verbunden", () => {
    // AUD-D18-003 (lot C, 04.11.2026) : le monde du volet est construit par akteVerbundenWelt (fonction pure) ; AkteAnsicht lui passe lnQ.data et la fonction le pose sur la welt.
    expect(SRC).toMatch(/akteVerbundenWelt\(\{[\s\S]*?lnState:\s*lnQ\.data/);
    const WELT = readFileSync(new URL("../../modules/projekte/akteVerbundenWelt.js", import.meta.url), "utf8");
    expect(WELT).toMatch(/w\.lnState = lnState/);
  });
});
