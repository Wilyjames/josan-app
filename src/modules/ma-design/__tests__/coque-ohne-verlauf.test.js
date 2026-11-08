// ============================================================
//  08.11.2026 · MA-DESIGN (ordre de Wilfrid 14:00Z, essai 4) — la coque ne pose AUCUN dégradé.
//  p0.design-premium, p2.phasec-premium et wortlaut-556 tiennent le plafond de la feuille (178 / 180 dégradés) ; la
//  coque en ajoutait 4 (halo du héros, bouton or, héros et « Anträge » de Team) → 182, trois bancs rouges. Les quatre
//  sont rendus sans dégradé : halo en lueur floue (::before), reflet de l'or et fondus de Team en ombres intérieures.
//  Mesure Heute 390 : 3.77 / 4.42 / 8.04 / 6.42 % (avant, avec dégradés : 3.78 / 4.46 / 8.01 / 6.44) ; dk-heute 4.59.
//  Mutant tué : un dégradé remis dans la coque (① rougit, et les trois bancs de plafond avec).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const nu = MA_APP_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
describe("coque · aucun dégradé (plafond de la feuille)", () => {
  it("① zéro linear/radial/conic-gradient", () => {
    expect((nu.match(/(linear|radial|conic)-gradient/g) || []).length).toBe(0);
  });
  it("② le halo du héros est une lueur floue, le bouton or un aplat avec reflet", () => {
    expect(nu).toMatch(/\.maapp \.mx-hero::before\{content:"";position:absolute;z-index:-1;[^}]*filter:blur\(/);
    expect(nu).toMatch(/\.maapp \.mx-btn\.gold\{background:var\(--mx-gold\);[^}]*box-shadow:inset 0 calc/);
  });
});
