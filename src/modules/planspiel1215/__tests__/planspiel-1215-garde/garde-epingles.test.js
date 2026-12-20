// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ⑥ : les fichiers épinglés du contrat.
//  App.jsx (22520), LeitstandPremium 236, NetzCockpit 717, KommTeam 1270, BandPremium 91, ModulBand 195,
//  ZwillingBefund 131, AppZwilling.jsx 202, et MeinZwilling.jsx 266 (l'hôte du montage) : aucune ligne ajoutée ni retirée (H1 COMPLÈTE une ligne existante).
//  AssistentFrage.jsx : identique à 6346443653, octet pour octet (empreinte SHA-256 relevée sur 6346443653).
//  Compte : `wc -l` (sauts de ligne) ; NetzCockpit, comme ses propres bancs, en morceaux `split("\n")` (717).
// ============================================================
import { createHash } from "node:crypto";
import { describe, it, expect } from "vitest";
import { lies } from "./_garde.js";

const WC = (s) => (s.match(/\n/g) || []).length;
const SPLIT = (s) => s.split("\n").length;
export const EPINGLES = [
  ["src/legacy/App.jsx", 22520, WC],
  ["src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx", 236, WC],
  ["src/modules/tagesbericht/components/NetzCockpit.jsx", 717, SPLIT],
  ["src/modules/dispoteam/komm/KommTeam.jsx", 1270, WC],
  ["src/modules/zwillingRegler/premium/BandPremium.jsx", 91, WC],
  ["src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", 195, WC],
  ["src/modules/zwillingRegler/verhalten/ZwillingBefund.jsx", 131, WC],
  ["src/modules/zwillingRegler/verhalten/AppZwilling.jsx", 202, WC],
  ["src/modules/tagesbericht/components/MeinZwilling.jsx", 268, WC],   // 16.12 pose 1216-e : +2 lignes de FIX-SERVEUR lot 3 (2e960c4331, « nicht freigegeben » sous zwilling:freigabe_vorab_1216), hors Planspiel ;   // H1 monte le Planspiel en COMPLÉTANT une ligne existante (contrat)
];
const ASSISTENT = ["src/modules/assistent/components/AssistentFrage.jsx", "7f1fb6867bfc3848f6cd8463dc1fbc6d1b8331dc7bc8082057c886c56f67f657"];

describe("H4 ⑥ fichiers épinglés", () => {
  for (const [datei, n, zaehle] of EPINGLES) {
    it(`${datei} : ${n} lignes`, () => {
      const ist = zaehle(lies(datei));
      expect(ist === n ? "" : `${datei} [epingle] ${ist} lignes au lieu de ${n} : compléter une ligne existante, jamais en ajouter ni en retirer`).toBe("");
    });
  }
  it(`${ASSISTENT[0]} : identique à 6346443653`, () => {
    const ist = createHash("sha256").update(lies(ASSISTENT[0])).digest("hex");
    expect(ist === ASSISTENT[1] ? "" : `${ASSISTENT[0]} [identique] modifié depuis 6346443653 (sha256 ${ist}) : aucune ligne ajoutée ni changée`).toBe("");
  });
  it("la règle mord : une ligne de plus se voit", () => {
    expect(WC("a\nb\n")).toBe(2);
    expect(WC("a\nb\nc\n")).not.toBe(2);
    expect(SPLIT("a\nb\n")).toBe(3);
  });
});
