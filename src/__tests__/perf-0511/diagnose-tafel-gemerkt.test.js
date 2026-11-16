// ============================================================
//  PERF 05.11.2026 · DIAGNOSE — LES DEUX TABLEAUX DU CAHIER NE SE
//  REDESSINENT PAS À CHAQUE SOURCE QUI ARRIVE.
//
//  DiagnoseView se redessine à chaque lecture qui répond à l'ouverture
//  (≈ 10 fois : Konten, Meldungen, Divergenz, Register, Verwaltung, Statistik,
//  Fuhrpark…). `GateSweepTafel` (Gate Sweep + Seiten-Abdeckung, 120 lignes
//  chacun) se redessinait avec elle : 30–60 ms par rendu (dev), ≈ 20 ms (prod),
//  mesurés en local. Il ne prend AUCUNE prop : son contenu est désormais un
//  `memo`, qui ne bouge qu'avec ses registres (useRegister).
//  L'export par défaut reste une FONCTION (banc audit-schirm-rendu).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import GateSweepTafel from "../../modules/diagnose/components/GateSweepTafel.jsx";

describe("PERF 05.11 · Diagnose : GateSweepTafel gemerkt", () => {
  it("l'export par défaut est une fonction qui rend un composant memo, sans prop", () => {
    expect(typeof GateSweepTafel).toBe("function");
    const el = GateSweepTafel();
    expect(el.type && el.type.$$typeof).toBe(Symbol.for("react.memo"));
    expect(el.props).toEqual({});
  });
  it("DiagnoseView le monte sans prop (sinon le memo ne servirait à rien)", () => {
    const dv = readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
    expect(dv).toContain("<GateSweepTafel />");
    expect(dv).not.toMatch(/<GateSweepTafel\s+\w/);
  });
});
