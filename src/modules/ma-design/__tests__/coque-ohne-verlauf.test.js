// ============================================================
//  08.11.2026 · MA-DESIGN — coque : SEULS les 2 dégradés de team.png.
//  Ordre de Wilfrid 14:00Z : p0.design-premium, p2.phasec-premium et wortlaut-556 tiennent le plafond de la feuille
//  (178 / 180 dégradés) ; la coque en ajoutait 4 → 182. Le halo du héros (lueur floue en ::before) et le reflet de l'or
//  (ombre intérieure) restent sans dégradé : ils ne coûtent rien à la porte Heute (3,77 / 4,42).
//  A 14:38Z / 14:55Z (k4 ki34 : Team 390 à 5,86, rejeté) : le bloc du haut de Team (135°, held-a → held-b) et
//  « Einreichen » (180°, aktion-a → aktion-b) reprennent le dégradé de team.png, chacun déclaré UNE fois en jeton
//  (--mx-grad-team-held / --mx-grad-team-aktion, ma-app-tokens.js). La borne n'est pas relevée : B.hex-digue retire
//  au moins 4 dégradés ailleurs (le train vérifie wortlaut-556 sur l'union).
//  ① coque (ma-app.js) : zéro dégradé écrit ; ② jetons : exactement ces 2 ; ③ Team les lit, rien d'autre ;
//  ④ halo et or toujours sans dégradé ; le halo centré par jetons, sans px brut.
//  Mutants tués : un 3e dégradé dans la coque ou les jetons (① / ②) ; Team remise en aplat, ou la lueur de Heute
//  laissée sur le héros de Team (③).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const nu = ohneKommentar(MA_APP_CSS);
const tok = ohneKommentar(MA_APP_TOKENS_CSS);
const GRAD = /(linear|radial|conic)-gradient/g;

describe("coque · seuls les 2 dégradés de team.png", () => {
  it("① la coque n'écrit aucun dégradé : elle lit les jetons", () => {
    expect((nu.match(GRAD) || []).length).toBe(0);
  });
  it("② les jetons portent exactement les 2 dégradés de team.png, chacun une fois", () => {
    expect((tok.match(GRAD) || []).length).toBe(2);
    expect(tok).toContain("--mx-grad-team-held:linear-gradient(135deg,var(--mx-team-held-a),var(--mx-team-held-b));");
    expect(tok).toContain("--mx-grad-team-aktion:linear-gradient(180deg,var(--mx-team-aktion-a),var(--mx-team-aktion-b));");
  });
  it("③ Team : le bloc du haut et « Einreichen » lisent ces jetons, et eux seuls", () => {
    expect(nu).toMatch(/\.maapp \.mx-team \.mx-hero\{background:var\(--mx-grad-team-held\);/);
    expect(nu).toMatch(/\.maapp \.mx-team \.mx-einr\{background:var\(--mx-grad-team-aktion\);/);
    expect((nu.match(/var\(--mx-grad-team-held\)/g) || []).length).toBe(1);
    expect((nu.match(/var\(--mx-grad-team-aktion\)/g) || []).length).toBe(1);
    // la lueur dorée de Heute ne passe pas sur le héros de Team (k4 ki34 : 5,23 → 6,50 % avec elle)
    expect(nu).toMatch(/\.maapp \.mx-team \.mx-hero::before\{content:none\}/);
  });
  it("④ halo en lueur floue centrée par jetons (sans px brut), or en aplat avec reflet", () => {
    expect(nu).toMatch(/\.maapp \.mx-hero::before\{content:"";position:absolute;z-index:-1;[^}]*right:calc\(var\(--mx-halo-x\) [^}]*top:calc\(var\(--mx-halo-y\) [^}]*filter:blur\(/);
    expect(nu).not.toMatch(/\.mx-hero::before\{[^}]*\d+px/);
    expect(nu).toMatch(/\.maapp \.mx-btn\.gold\{background:var\(--mx-gold\);[^}]*box-shadow:inset 0 calc/);
  });
});
