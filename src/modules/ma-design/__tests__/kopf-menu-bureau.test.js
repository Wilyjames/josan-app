// ============================================================
//  08.11.2026 · MA-DESIGN — au bureau, « MA-13 · Profil » du panneau ouvre le menu de l'en-tête (dk-*.png : pas
//  d'avatar dans l'en-tête), sans perdre un geste ; sans en-tête neuf, le Profil comme avant.
//  Mutant tué : MaNav qui n'appelle plus kopfMenuOeffnen (③) ; un désenregistrement qui efface le suivant (②).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kopfMenuSetzen, kopfMenuOeffnen } from "../kopfMenu.js";

describe("MA-DESIGN · menu de l'en-tête depuis le panneau du bureau", () => {
  it("① sans en-tête neuf : rien d'ouvert, le Profil prend la main", () => {
    expect(kopfMenuOeffnen()).toBe(false);
  });
  it("② enregistré : ouvre ; un ancien désenregistrement n'efface pas le nouveau", () => {
    let n = 0;
    const weg1 = kopfMenuSetzen(() => { n += 1; });
    const weg2 = kopfMenuSetzen(() => { n += 10; });
    weg1();
    expect(kopfMenuOeffnen()).toBe(true);
    expect(n).toBe(10);
    weg2();
    expect(kopfMenuOeffnen()).toBe(false);
  });
  it("③ câblage : le panneau essaie le menu d'abord ; l'en-tête cache l'avatar au bureau seulement", () => {
    const nav = readFileSync(new URL("../../maTabbar/MaNav.jsx", import.meta.url), "utf8");
    expect(nav).toContain('kopfMenuOeffnen() || (onProfil ? onProfil() : setTab && setTab("profil"))');
    const tor = readFileSync(new URL("../MaKopfTor.jsx", import.meta.url), "utf8");
    expect(tor).toContain("kopfMenuSetzen(() => setMenu(true))");
    const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
    expect(css).toContain("@media (min-width:1024px){.maapp .mx-top{padding-top:24px;padding-bottom:14px}.maapp .mx-top .mx-avb{display:none}}");
  });
});
