// AUDIT-1111 Lohn · L29 (MINEURE) — ANCIEN AUDIT VT2609 app-befunde, ENCORE PRÉSENT : BueroTab.jsx:898 rouvre le mois
// Büro sans frage() ; le mois chantier (MonatsAbschluss.jsx:230-236) demande confirmation. Le commentaire :860-869 dit
// la décision « au pupitre » : aucune décision du propriétaire trouvée. ATTENDU : frage() avant monatOeffnen. Banc de texte.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L29 .rouge · rouvrir le Büro demande confirmation", () => {
  it("frage() avant monatOeffnen", () => {
    const B = readFileSync(new URL("../../components/BueroTab.jsx", import.meta.url), "utf8");
    const i = B.indexOf("bueroRepository.monatOeffnen(");
    expect(i).toBeGreaterThan(0);
    expect(B.slice(Math.max(0, i - 700), i)).toContain("frage(");
  });
});
