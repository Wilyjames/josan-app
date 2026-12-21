// AV-18 (M2.audit-verwaltung, m2/audit-verwaltung-1111 @e2ca7ac630 ; repris par
// a/u-app3-d-1111 @e3eb223f02) — copie sans skip du banc .rouge : le journal
// « Verwaltung » montre aussi le domaine stammdaten (le geste s'y écrit ; le serveur
// permet la lecture). VW-03 (t41) : et le RETRAIT d'un MA s'y tait, parce qu'il recopie
// le Stundenlohn (verlauf/sicht.js ⑤, banc vw03-enge-sicht-ohne-ma-abgang.test.js).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ENGE_SICHT_OHNE } from "../../modules/verlauf/sicht.js";

describe("AV-18 — journal Verwaltung avec le domaine stammdaten", () => {
  it("EIGENE_VERLAUF_DOMAENEN.verwaltung contient « stammdaten »", () => {
    const src = readFileSync("src/legacy/App.jsx", "utf8");
    const m = src.match(/export const EIGENE_VERLAUF_DOMAENEN=\{\s*verwaltung:(\[[^\]]*\])/);
    expect(m).toBeTruthy();
    expect(JSON.parse(m[1])).toContain("stammdaten");
  });

  it("le geste s'écrit bien dans ce domaine — et son retrait ne porte plus le taux", () => {
    const schirm = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
    expect(schirm).toMatch(/logEreignis\(\{domaene:"stammdaten",aktion:"mitarbeiter_entfernt"/);
    expect(schirm).not.toMatch(/stundenlohn:/);   // Z1 audit-fix 13.12 (audit B HAUT 2) : la trace n'emporte plus le taux ; la vue bornée reste muette
    expect(ENGE_SICHT_OHNE, "donc la vue bornée se tait sur cette paire")
      .toContainEqual({ domaene: "stammdaten", aktion: "mitarbeiter_entfernt" });
  });
});
