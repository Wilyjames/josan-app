// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT g4a — AUD-D17-003.
//  « Le message d'acceptation dit « Die Position verlässt die Rentabilität
//  dieser Baustelle » alors qu'elle Y est affectée » (simulation s.185) :
//  « Vorschlag annehmen » n'envoie que kostenId/status, et `auswirkungen`
//  lisait `baustelle` seul. Attendu : « Die Rentabilität von <Baustelle>
//  ändert sich » ; « verlässt » seulement pour un refus (pauschal).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import "../befehle.metier.js";
import { befehlDefinition } from "../befehle.js";

const auswirkungen = (args) => befehlDefinition("kostenZuordnen").auswirkungen(args);

describe("AUD-D17-003 · « Vorschlag annehmen » nomme la Baustelle qui change", () => {
  it("bestätigt avec la Baustelle du Vorschlag : « ändert sich »", () => {
    expect(auswirkungen({ status: "bestaetigt", vorschlagBaustelle: "AUDIT-SIM-C" })[0].text)
      .toBe("Die Rentabilität von AUDIT-SIM-C ändert sich");
  });
  it("manuell : la Baustelle choisie", () => {
    expect(auswirkungen({ status: "manuell", baustelle: "AUDIT-SIM-A" })[0].text)
      .toBe("Die Rentabilität von AUDIT-SIM-A ändert sich");
  });
  it("abgelehnt (pauschal) : la position quitte la Baustelle", () => {
    expect(auswirkungen({ status: "abgelehnt", vorschlagBaustelle: "AUDIT-SIM-C" })[0].text)
      .toBe("Die Position verlässt die Rentabilität dieser Baustelle");
  });
  it("l'écran transporte la Baustelle du Vorschlag", () => {
    const src = readFileSync(fileURLToPath(new URL("../../modules/statistik/components/StatistikBereich.jsx", import.meta.url)), "utf8");
    expect(src).toContain("vorschlagBaustelle: (kp.vorschlag && kp.vorschlag.baustelle) || null");
  });
});
