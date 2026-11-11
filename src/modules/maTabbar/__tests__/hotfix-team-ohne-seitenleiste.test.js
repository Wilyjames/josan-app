// ============================================================
//  09.11.2026 · HOTFIX (Wilfrid, capture du bureau) — « la barre verticale de nav bleue doit se ausblenden quand on est dans Team ».
//  Au bureau, dans Team (.mx-team-dk), le menu de gauche glisse hors de l'écran (liseré de --sp-1), revient au survol ou au
//  clavier (focus VISIBLE : le clic sur « Team » ne le retient pas) ; la colonne ne lui réserve plus 232 px. Ailleurs : inchangé.
//  Mutant : avec :focus-within, le clic sur « Team » laisse le menu ouvert — le banc l'interdit.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync("src/modules/maTabbar/maquette-tabbar.css", "utf8");
const block = css.slice(css.indexOf("HOTFIX 09.11"));

describe("HOTFIX 09.11 · Team au bureau sans le menu de gauche", () => {
  it("dans Team (≥ 1024 px) : le menu glisse hors de l'écran, la colonne ne garde que le liseré", () => {
    // 11.11 (revue, T3) : seulement avec un pointeur qui survole — au tactile le menu ne revenait jamais (banc rev-team-tactile)
    expect(block).toContain("@media (min-width:1024px) and (hover:hover){\n  .maapp:has(.mx-team-dk) > .mx-side{transform:translateX(calc(-100% + var(--sp-1)))}");
    // 09.11 (Wilfrid : « ausblenden n'est pas normal » — capture du menu à moitié sorti) : AUCUNE animation, jamais d'état intermédiaire
    expect(block).not.toMatch(/transition/);
    expect(block).toContain(".maapp:has(> .mx-side):has(.mx-team-dk){padding-left:var(--sp-1)}");
  });
  it("il revient au survol et au clavier seulement — jamais retenu par le clic (mutant :focus-within)", () => {
    expect(block).toContain(".maapp:has(.mx-team-dk) > .mx-side:not([data-ruhig]):is(:hover,:has(:focus-visible)){transform:none;");
    // après un clic dans le menu (« Team »), il reste retiré sous la souris jusqu'à ce qu'elle le quitte
    const nav = readFileSync("src/modules/maTabbar/MaNav.jsx", "utf8");
    // 11.11 (revue) : seul le clic de la SOURIS retient (detail ≥ 1) ; Entrée (detail 0) laisse le focus visible — banc rev-ma-nav-entree-clavier
    expect(nav).toContain('onClick={(e) => { if (!e || e.detail !== 0) setRuhig(true); if (setTab) setTab(id); }}');
    expect(nav).toContain('data-ruhig={ruhig ? "" : undefined} onMouseLeave={() => setRuhig(false)}');
    expect(block).not.toContain(":focus-within");
  });
  it("hors de Team : la règle d'avant (232 px réservés) est intacte ; sans animation", () => {
    expect(css).toContain(".maapp:has(> .mx-side){padding-left:calc(232px + env(safe-area-inset-left, 0px))}");
    expect(block).not.toMatch(/!important/);
  });
});
