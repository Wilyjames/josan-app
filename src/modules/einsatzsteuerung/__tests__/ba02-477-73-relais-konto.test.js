// ============================================================
//  M1.ba-02 · FAUTE 477-7.3 (A.chef-lib, part einsatzsteuerung, 12.11.2026) —
//  LE RELAIS DU PLANUNGSASSISTENT DOIT DIRE QUEL COMPTE ATTEND LA RÉPONSE.
//  La lib (L-REFUS-8 @685dc66baf, en prod) lit `opt.konto` dans
//  `relaisVorschlagen` : la question porte `antwortKonto`, la réponse va à
//  `konto:<id>` et non à tout le profil (Q21). « Schick das an … » du
//  Planungsassistent doit le lui passer depuis `ein.relais.kontoId` (posé par
//  l'hôte, App.jsx, chez A.u-app1). Même forme que ba-07 (e10e47c7cd).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/PlanungsPanel.jsx", import.meta.url), "utf8");

describe("477-7.3 — le relais du Planungsassistent passe le compte", () => {
  it("l'appel de relaisVorschlagen passe `konto: ein.relais.kontoId`", () => {
    const i = SRC.indexOf("relaisVorschlagen(null, {");
    expect(i).toBeGreaterThan(0);
    const appel = SRC.slice(i, SRC.indexOf("});", i));
    expect(appel).toMatch(/konto:\s*ein\.relais\.kontoId/);
  });

  it("Zeuge : un seul appel du relais dans l'écran (pas de second chemin sans compte)", () => {
    expect(SRC.split("relaisVorschlagen(null, {").length - 1).toBe(1);
  });
});
