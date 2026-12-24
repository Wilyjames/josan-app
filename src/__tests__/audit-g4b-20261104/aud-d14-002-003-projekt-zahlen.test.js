// ============================================================
//  AUDIT G4b · 04.11.2026 — deux chiffres lus comme des faits.
//  AUD-D14-002 : « Kein Preis hinterlegt · 0,00 € » (le 0,00 € se lit comme un
//    montant consommé, alors qu'aucun prix ne mesure les heures).
//  AUD-D14-003 : « Marge gesichert » négative sans aucun Erlös saisi.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { forecast } from "../../modules/projekte/nachtrag.js";

const SRC = readFileSync(new URL("../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");

describe("Projekte : pas de chiffre sans mesure", () => {
  it("AUD-D14-002 · sans prix, le Verbraucht de la liste s'écrit « — »", () => {
    expect(SRC).toMatch(/<ZahlBlock gross=\{pStand\.ohnePreis && !\(pStand\.verbraucht > 0\) \? "—" : euro\(pStand\.verbraucht\)\}/);
  });
  it("AUD-D14-003 · sans Erlös : erloesFehlt, et l'écran dit « nicht messbar »", () => {
    const f = forecast({ budgetCt: 100000, istKostenCt: 30000 });
    expect(f.erloesFehlt).toBe(true);
    expect(f.margeSicherCt).toBe(-30000);
    expect(forecast({ istKostenCt: 30000, erloesGesichertCt: 50000 }).erloesFehlt).toBe(false);
    // P1 (24.12.2026) : la phrase vit dans auftragssumme1224.js (sans Auftragssumme, la marge prend les Rechnungen, et le dit).
    expect(SRC).toContain("<MargeAusRechnungen projekt={projekt} kostenCt={f.kostenGesamtCt} />");
    expect(readFileSync(new URL("../../modules/projekte/auftragssumme1224.js", import.meta.url), "utf8")).toContain("Marge nicht messbar — keine Auftragssumme eingetragen und keine Rechnung zum Projekt");
  });
});
