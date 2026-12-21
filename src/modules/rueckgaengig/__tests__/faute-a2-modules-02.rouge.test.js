// ============================================================
//  FAUTE-A2-modules-02 · 13.11.2026 (audit métier, 2e tour) — BANC ROUGE.
//
//  La garde « relire puis comparer » (angebot.js ③) ne jouait que si l'offre
//  portait `stand` ET `standJetzt`. Sans eux, `angebotAnnehmen` défaisait sans
//  rien relire, sans le dire. Un futur appelant qui oublie `standJetzt` écrase
//  ce qu'un collègue a changé entre-temps.
//  Exigence (OUI (a) de M1, 13.11 07:07Z) : `angebotBauen` refuse une offre sans
//  `stand` ou sans `standJetzt` (rend null), comme il refuse une offre sans `zurueck`.
// ============================================================
import { describe, it, expect } from "vitest";
import { angebotBauen } from "../angebot.js";

const tuer = () => {};

describe("FAUTE-A2-modules-02 · pas d'offre sans relecture", () => {
  it("ROUGE : sans stand ni standJetzt → null", () => {
    expect(angebotBauen({ was: "geloescht", zurueck: tuer, jetzt: 0 })).toBe(null);
  });
  it("ROUGE : stand sans standJetzt → null ; standJetzt sans stand → null", () => {
    expect(angebotBauen({ was: "x", stand: "a", zurueck: tuer, jetzt: 0 })).toBe(null);
    expect(angebotBauen({ was: "x", standJetzt: () => "a", zurueck: tuer, jetzt: 0 })).toBe(null);
  });
  it("témoin : avec stand, standJetzt et zurueck, l'offre existe", () => {
    const a = angebotBauen({ was: "x", stand: "a", standJetzt: () => "a", zurueck: tuer, jetzt: 0 });
    expect(a && a.stand).toBe("a");
  });
});
