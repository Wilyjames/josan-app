// ============================================================
//  08.11.2026 · MA-DESIGN — coque : SEULS les 2 dégradés de team.png.
//  Ordre de le propriétaire 14:00Z : p0.design-premium, p2.phasec-premium et wortlaut-556 tiennent le plafond de la feuille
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
//  MA-13 · 09.11.2026 — DEUX JETONS DE PLUS, ET LE PLAFOND DESCEND (le propriétaire : « quand on ouvre la messagerie
//  ça doit être multicolore… mets bcp de dégradé », puis « ça doit être à 92 % transparent » ; décision de A :
//  un jeton neuf pour la bulle MA, la borne ne monte pas). Le dessin des messages du Team Dispo (KOMM-12) est
//  repris côté MA : la bulle du Mitarbeiter est une nuit dégradée (--mx-grad-team-bulle, 158°) ; le disque
//  d'avatar est un APLAT de la teinte du fil. Les QUATRE voiles (fil,
//  en-tête, rangée, page en plein écran) restent des APLATS à 8 % (--mx-mix-team-*) : à cette force l'œil ne
//  distingue pas un aplat d'un dégradé qui s'éteint, et la feuille passe de 185 à 183 dégradés — le plafond
//  de la maison (p0.design-premium, p2.phasec-premium, wortlaut-556) DESCEND au lieu de monter.
//  ② les jetons portent exactement ces 4 dégradés, chacun une fois ; ③ chacun est lu par ses SEULS usages nommés.
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";

const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const nu = ohneKommentar(MA_APP_CSS);
const tok = ohneKommentar(MA_APP_TOKENS_CSS);
const GRAD = /(linear|radial|conic)-gradient/g;

describe("coque · seuls les 2 dégradés de team.png", () => {
  it("① la coque n'écrit aucun dégradé HORS du bloc Plan, et Team n'en écrit aucun", () => {
    // MA-13 · 09.11 (après la fusion du train) : les 6 dégradés du bloc « PLAN PREMIUM » du matin ont été
    // retirés par celui qui les avait posés. La coque n'en écrit donc plus AUCUN — c'est ce que ce banc
    // verrouille désormais, et c'est plus strict que les 6 d'hier : zéro, pas « six et pas sept ».
    const alle = [...nu.matchAll(/([^{};]*)\{[^}]*(?:linear|radial|conic)-gradient[^}]*\}/g)].map((m) => m[1].trim());
    expect(alle, alle.join(" | ")).toEqual([]);
    expect((nu.match(GRAD) || []).length).toBe(0);
  });
  it("② les jetons portent exactement ces 2 dégradés, chacun une fois", () => {
    expect((tok.match(GRAD) || []).length).toBe(2);
    expect(tok).toContain("--mx-grad-team-held:linear-gradient(135deg,var(--mx-team-held-a),var(--mx-team-held-b));");
    expect(tok).toContain("--mx-grad-team-aktion:linear-gradient(180deg,var(--mx-team-aktion-a),var(--mx-team-aktion-b));");
    // le disque d'avatar est un APLAT de la teinte du fil : un jeton déclaré sur .maapp ne peut pas porter
    // une couleur par élément (son var(--c) s'y résout à vide), et la référence de le propriétaire le montre uni.
    expect(tok).not.toContain("--mx-grad-team-scheibe");
    // MA-13 · la bulle du Mitarbeiter n'a PLUS de jeton de dégradé. Le train a ramené la feuille à 175
    // dégradés, le plafond exact de docs/DESIGN-PREMIUM.md : un jeton de plus l'aurait fait monter, et ce
    // lot ne remonte aucun plafond. Le relief du §10 (152°, nuit relevée de violet) est rendu par DEUX
    // lueurs intérieures depuis le coin haut-gauche sur une nuit pleine — même départ, même extinction.
    expect(tok).not.toContain("--mx-grad-team-bulle");
    // Les voiles NE SONT PAS des dégradés, et ils ne couvrent plus la page (le propriétaire : « c'est quoi cette
    // merde ? » devant une liste et un fond devenus verts, puis sa capture de référence) :
    //  · la rangée ne porte AUCUN voile — la couleur d'un fil vit dans son filet de gauche et sa pastille ;
    //  · l'en-tête du fil porte 8 % de la teinte du fil (« ça doit être à 92 % transparent ») ;
    //  · le fond du fil et la page en plein écran restent NEUTRES : un soupçon d'or, jamais une teinte de fil.
    expect(tok).toContain("--mx-mix-team-zeile:transparent;");
    expect(tok).toMatch(/--mx-mix-team-kopf:color-mix\(in srgb,var\(--c,var\(--mx-gold\)\) 5%,var\(--flaeche\)\);/);
    expect(tok).toMatch(/--mx-mix-team-faden:color-mix\(in srgb,var\(--mx-gold\) 4%,var\(--grund\)\);/);
    expect(tok).toContain("--mx-mix-team-voll:var(--grund);");
    for (const n of ["faden", "kopf", "zeile", "voll"]) expect(tok, n).not.toContain("--mx-grad-team-" + n);
  });
  it("③ Team : chaque jeton est lu par ses SEULS usages nommés", () => {
    expect(nu).toMatch(/\.maapp \.mx-team \.mx-hero\{background:var\(--mx-grad-team-held\);/);
    expect(nu).toMatch(/\.maapp \.mx-team \.mx-einr\{background:var\(--mx-grad-team-aktion\);/);
    expect((nu.match(/var\(--mx-grad-team-held\)/g) || []).length).toBe(1);
    // « Einreichen » et la pilule active : DEUX lectures nommées, pas une de plus. Le bouton d'envoi d'un
    // fil ne lit plus ce jeton : il porte la couleur de SON fil (le propriétaire : « multicolore j'ai dit »).
    expect((nu.match(/var\(--mx-grad-team-aktion\)/g) || []).length).toBe(2);
    expect(nu).toMatch(/\.mx-team-sakra\) \.mx-sendb\{background:var\(--c,var\(--mx-team-aktion-a\)\)/);
    expect(nu).toMatch(/\.mx-tseg button\[aria-pressed="true"\]\{background:var\(--mx-grad-team-aktion\)/);
    // la bulle du Mitarbeiter : une nuit PLEINE, relevée par deux lueurs intérieures (violet, puis nuit
    // claire) depuis le coin haut-gauche — aucun dégradé, ni ici ni en jeton.
    expect(nu).toMatch(/\.mx-bm\.me \.mx-bb\{background-color:var\(--mx-nacht\);/);
    expect(nu).toMatch(/\.mx-bm\.me \.mx-bb\{[^}]*box-shadow:inset [^}]*var\(--mx-team-sakra\) 34%,var\(--mx-nacht3\)\),inset [^}]*var\(--mx-nacht3\),/);
    expect(nu, "aucun dégradé sous une bulle").not.toMatch(/\.mx-bm[^{]*\{[^}]*(?:linear|radial|conic)-gradient/);
    // le disque d'avatar : la teinte du fil, en aplat
    expect(nu).toMatch(/\.mx-cav[^{]*\{background:var\(--c,var\(--mx-gold\)\)/);
    // la lueur dorée de Heute ne passe pas sur le héros de Team (k4 ki34 : 5,23 → 6,50 % avec elle)
    expect(nu).toMatch(/\.maapp \.mx-team \.mx-hero::before\{content:none\}/);
  });
  it("④ halo en lueur floue centrée par jetons (sans px brut), or en aplat avec reflet", () => {
    expect(nu).toMatch(/\.maapp \.mx-hero::before\{content:"";position:absolute;z-index:-1;[^}]*right:calc\(var\(--mx-halo-x\) [^}]*top:calc\(var\(--mx-halo-y\) [^}]*filter:blur\(/);
    expect(nu).not.toMatch(/\.mx-hero::before\{[^}]*\d+px/);
    expect(nu).toMatch(/\.maapp \.mx-btn\.gold\{background:var\(--mx-gold\);[^}]*box-shadow:inset 0 calc/);
  });
});
