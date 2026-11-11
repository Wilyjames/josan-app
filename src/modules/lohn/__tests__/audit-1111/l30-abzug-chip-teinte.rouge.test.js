// AUDIT-1111 Lohn · L30 (MINEURE) — ANCIEN AUDIT VT2609 app-befunde, ENCORE PRÉSENT : LohnabzuegeTab.jsx:501 (abgelehnt)
// et :504 (überfällig) ont la même pastille « rot » ; seule l'icône distingue une demande morte d'une coupe en retard
// (corrigé pour la Klärung, KlaerungTab.jsx:51-60). ATTENDU : deux teintes. Banc de texte.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L30 .rouge · abgelehnt ≠ überfällig", () => {
  it("teintes distinctes", () => {
    const J = readFileSync(new URL("../../components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
    const abg = /a\.status === "abgelehnt" \? <span className="kf-chip (\w+)"/.exec(J)?.[1];
    const ueb = /st\.stufe === "ueberfaellig" \? "(\w+)"/.exec(J)?.[1];
    expect(abg && ueb).toBeTruthy();
    expect(abg).not.toBe(ueb);
  });
});
