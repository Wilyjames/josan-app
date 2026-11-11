// ============================================================
//  11.11.2026 · MOD-DATEIEN — AUDIT DU DOMAINE `dateien`.
//  Un banc de COMPORTEMENT par faute corrigée ; chacun était rouge sur la
//  tête du train 27+28 (f5d1a3d6f2). Mondes inventés, aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { betragAus } from "../components/BaustellenPostfach.jsx";

describe("② le montant du Tankbeleg : un point mal placé ne se devine pas", () => {
  it("« 1,234.56 » (écriture anglaise) n'est PAS lu 1,23 € — il est refusé", () => {
    expect(betragAus("1,234.56")).toBeNaN();
  });
  it("un point hors groupe de trois, ou après la virgule, est refusé", () => {
    for (const s of ["1.23,45", "12.34,5", "0,5.", "1234.567,89"]) expect(betragAus(s), s).toBeNaN();
  });
  it("les écritures allemandes restent lues comme avant", () => {
    expect(betragAus("1.234,56")).toBe(1234.56);
    expect(betragAus("1.234.567,89")).toBe(1234567.89);
    expect(betragAus("89,90")).toBe(89.9);
    expect(betragAus("0,00")).toBe(0);
    expect(betragAus(",5")).toBe(0.5);
    expect(betragAus("5,")).toBe(5);
    expect(betragAus("12.50")).toBe(12.5);
    expect(betragAus("1.234")).toBe(1234);
    expect(betragAus("")).toBe(null);
  });
});
