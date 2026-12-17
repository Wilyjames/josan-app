// C8 K8 (REPRISE, 17.12.2026) — le client sous hotfix:alt_weg_1217 : AUS = la même liste (même objet) ; AN = sans les anciens Modelle.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { ALT_WEG_SCHALTER, altWegAn, istAltAblauf, ohneAlteAblaeufe } from "../altWeg1217.js";

const L = [{ ablauf_id: "tankbeleg", nr: 1 }, { ablauf_id: "d2_tagesbericht_tagesbericht_schreiben", nr: 1 }, { ablauf_id: "monatsabschluss_lohn", nr: 2 }, { ablauf_id: "audit_probe" }];
describe("altWeg1217", () => {
  it("AUS (absente, « aus », « AN », carte illisible) : la même liste, le même objet", () => {
    for (const k of [{}, { [ALT_WEG_SCHALTER]: "aus" }, { [ALT_WEG_SCHALTER]: "AN" }]) {
      expect(altWegAn(k)).toBe(false);
      expect(ohneAlteAblaeufe(L, undefined, k)).toBe(L);
    }
    expect(altWegAn()).toBe(false);   // banc : aucune carte posée
    expect(ohneAlteAblaeufe(L)).toBe(L);
  });
  it("AN : les anciens Modelle tombent (paie masquée), le catalogue reste ; un objet d'erreur passe tel quel", () => {
    const k = { [ALT_WEG_SCHALTER]: "an" };
    expect(ohneAlteAblaeufe(L, undefined, k)).toEqual([{ ablauf_id: "d2_tagesbericht_tagesbericht_schreiben", nr: 1 }]);
    const f = { fehler: "x" };
    expect(ohneAlteAblaeufe(f, undefined, k)).toBe(f);
    expect(istAltAblauf("ust_bwa#4")).toBe(true);
    expect(istAltAblauf("d4_abschluss_monat_schliessen")).toBe(false);
  });
  it("la liste et la migration sont celles du générateur", () => {
    expect(execFileSync("node", ["scripts/alt-weg-1217/alt-weg.mjs", "--check"]).toString()).toContain("à jour");
  });
});
