// AUDIT-1111 Lohn · L02 (MAJEURE) — src/lib/lohn.js:1076 netMinutes : « 00:00–24:00 » paie 1380 min (23 h).
// Le commentaire l.1059-1066 : aucune Schicht de 24 h n'est légale, une telle saisie vaut zéro (07:00–07:00 = 0).
// ATTENDU : 0. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import process from "node:process";
import { netMinutes } from "../../../../lib/lohn.js";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L02 .rouge · 24 h = saisie fausse = 0", () => {
  it("07:00–07:00 = 0 et 00:00–24:00 = 0", () => {
    expect(netMinutes("07:00", "07:00", "2026-11-02")).toBe(0);
    expect(netMinutes("00:00", "24:00", "2026-11-02")).toBe(0);   // prod : 1380
  });
});
