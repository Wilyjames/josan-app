// AUDIT-1111 Lohn · L09 (MINEURE) — src/modules/lohn/bueroNachweisExcel.js:44 (std >= 6 ? 30 : 0) : une journée
// Büro de plus de 9 h montre 30 min de pause (ArbZG §4 : 45 min). Pas d'effet sur le montant.
// ATTENDU : 45. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { bueroTagesZeile } from "../../bueroNachweisExcel.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L09 .rouge · Excel Büro : pause > 9 h", () => {
  it("10 h → 45 min", () => { expect(bueroTagesZeile({ kategorie: "buero", std: 10 }).pause).toBe(45); });   // prod : 30
});
