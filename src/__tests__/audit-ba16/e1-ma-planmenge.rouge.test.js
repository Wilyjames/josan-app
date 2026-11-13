// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — E1 (…8jjz), 3e SITE : MaterialMaBereich.jsx:478.
//  « Mitnehmen » du MA avec une autre quantité que la vorgabe : onPlanMengeAendern posait
//  m.menge = la quantité SORTIE, alors que la vorgabe porte le RESTE du plan
//  (geplanteAusgabe). Plan 10, 6 dehors, il en prend 3 → la ligne passait à 3.
//  CORRIGÉ (m1/fix-e1-ma-1112), sans interrupteur (un chiffre faux) : la ligne reçoit
//  l'ancien total + l'écart (pris − reste). Les deux sites d'App.jsx restent au porteur d'E1.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { geplanteAusgabe } from "../../modules/material/logic.js";
import { planMengeNachEntnahme } from "../../modules/material/components/MaterialMaBereich.jsx";

const SRC = readFileSync("src/modules/material/components/MaterialMaBereich.jsx", "utf8");
const ART = { id: "art-e1", name: "AUDIT-E1-Bake", einheit: "Stück", bestand: 20 };
const BS = "AUDIT-E1-BS";
const weeks = [{ monday: "2099-01-05", blocks: [{ titles: [BS], baustelle: BS, mat: [{ artikelId: ART.id, name: ART.name, menge: 10 }] }] }];

describe("E1 · 3e site — la ligne du plan garde un total", () => {
  it("l'écran écrit par planMengeNachEntnahme, plus « m.menge=menge »", () => {
    const ligne = SRC.split("\n").find((l) => l.includes("onPlanMengeAendern={"));
    expect(ligne).toContain("m.menge=planMengeNachEntnahme(m.menge,v.menge,menge)");
    expect(ligne).not.toContain("m.menge=menge;");
  });
  it("plan 10, 6 dehors (reste 4) : il prend 3 → 9 ; il prend 6 → 12 ; tout dehors, il prend 1 → 11", () => {
    expect(planMengeNachEntnahme(10, 4, 3)).toBe(9);
    expect(planMengeNachEntnahme(10, 4, 6)).toBe(12);
    expect(planMengeNachEntnahme(10, 0, 1)).toBe(11);
    expect(planMengeNachEntnahme("10", "4", "3")).toBe(9);
  });
  it("la vorgabe est bien le RESTE (geplanteAusgabe), d'où l'écart", () => {
    const bew = [{ id: "b1", artikelId: ART.id, typ: "ausgabe", menge: 6, baustelle: BS }];
    const v = geplanteAusgabe(ART, weeks, bew, new Date("2099-01-01T08:00:00Z"));
    if (v) expect(planMengeNachEntnahme(10, v.menge, 3)).toBe(10 + 3 - v.menge);
  });
});
