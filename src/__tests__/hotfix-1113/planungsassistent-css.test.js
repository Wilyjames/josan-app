// HOTFIX 13.11 (propriétaire, capture 17:20Z) — le Planungsassistent du bureau : marge, barre fine, colonnes,
// hiérarchie, rythme, bouton, carte « Reihenfolge ». CSS seul (styles/refonte/dispo.js) + un title sur le nom.
// Rouge sans le correctif, vert avec. Wortlaut 437 / 474 : bancs à part, intacts.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { REFONTE_DISPO_CSS as css } from "../../styles/refonte/dispo.js";
const regel = (sel) => { const i = css.indexOf(sel + "{"); expect(i, sel).toBeGreaterThan(-1); return css.slice(i, css.indexOf("}", i)); };
const px = (r, p) => { const m = r.match(new RegExp(p + ":(\\d+)px")); return m ? +m[1] : null; };
describe("Hotfix 13.11 · Planungsassistent", () => {
  it("① marge intérieure de la carte ≥ 16 px (bureau 20, téléphone 16)", () => {
    expect(px(regel(".dispo-plan .pa2:not(.pa2-zeile)"), "padding")).toBeGreaterThanOrEqual(16);
    expect(css).toMatch(/@media \(max-width:620px\)\{\s*\.dispo-plan \.pa2:not\(\.pa2-zeile\)\{padding:16px\}/);
  });
  it("② barre de défilement fine, sans flèches, avec un espace avant les valeurs — bureau seul (tiroir intact)", () => {
    const r = regel(" .dispo-plan .pa2-koerper");
    expect(r).toContain("scrollbar-width:thin"); expect(px(r, "padding-right")).toBeGreaterThanOrEqual(8);
    expect(css).toContain(".dispo-plan .pa2-koerper::-webkit-scrollbar-button{display:none");
    expect(r).not.toMatch(/max-height|overflow/);   // Wortlaut 437 garde seul la hauteur
    const i = css.indexOf(" .dispo-plan .pa2-koerper{"); expect(css.lastIndexOf("@media screen and (min-width:621px){", i)).toBeGreaterThan(css.lastIndexOf("}\n}", i) - 1);
  });
  it("③ « Stunden je Person » : nom large sur une ligne (ellipse + title), valeurs en colonne fixe tabular-nums, jetons", () => {
    expect(regel(".dispo-plan .pa2-balken>li")).toContain("grid-template-columns:minmax(0,22ch) minmax(60px,1fr) 8ch");
    const n = regel(".dispo-plan .pa2-balken-n"); expect(n).toContain("white-space:nowrap"); expect(n).toContain("text-overflow:ellipsis");
    const z = regel(".dispo-plan .pa2-balken-z"); expect(z).toContain("tabular-nums"); expect(z).toContain("text-align:right");
    expect(regel(".dispo-plan .pa2-balken-v")).toContain("var(--rfa-gold");
    expect(readFileSync(new URL("../../modules/einsatzsteuerung/components/PlanungsVergleich.jsx", import.meta.url), "utf8"))
      .toContain('<span className="pa2-balken-n" title={p.name}>{p.name}</span>');
  });
  it("④ hiérarchie : la phrase « Am meisten … » est plus petite que le titre de section, et atténuée", () => {
    const t = px(regel(".dispo-plan .pa2-block-t"), "font-size"), k = px(regel(".dispo-plan .pa2-kopfsatz"), "font-size");
    expect(k).toBeLessThan(t); expect(regel(".dispo-plan .pa2-kopfsatz")).toContain("--tx-muted");
  });
  it("⑤ rythme régulier entre les sections", () => {
    expect(px(regel(".dispo-plan .pa2-block+.pa2-block"), "padding-top")).toBeGreaterThanOrEqual(16);
  });
  it("⑥ « Entwurf zeigen » : même hauteur que le champ, style bouton, pas l'air éteint", () => {
    expect(px(regel(".dispo-plan .pa2-satz>.pa2-btn"), "min-height")).toBe(px(regel(".dispo-plan .pa2-satz>.pa2-satz-feld"), "min-height"));
    expect(regel(".dispo-plan .pa2-satz>.pa2-btn:disabled")).toContain("opacity:1");
  });
  it("⑦ RETOUR VOULU PAR LE PROPRIÉTAIRE (14.11, capture de la Dispo du bureau) : les lignes .geld-banner.reihe reprennent leur aspect d'avant (marge, étiquette, champ) — le hotfix ne les touche plus", () => {
    // Remplace l'ancienne assertion « padding ≥ 16 px / étiquette 15 px sans petites capitales » : le propriétaire veut l'aspect mince d'avant le 13.11.
    expect(css).not.toContain(".dispo-plan .geld-banner.reihe{");
    expect(css).not.toContain(".dispo-plan .geld-banner.reihe>b{");
    expect(css).not.toContain(".dispo-plan .geld-banner.reihe>.k2-in{");
    expect(css).not.toMatch(/\.dispo-plan \.geld-banner\.reihe\{padding:12px 16px\}/);
  });
  it("⑧ règles de la feuille : ni couleur en dur, ni rgba, ni !important, ni graisse 900 dans le bloc", () => {
    const blk = css.slice(css.indexOf("HOTFIX PROPRIÉTAIRE (capture 17:20Z)"), css.indexOf("fin HOTFIX Planungsassistent"));
    expect(blk).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important|font-weight:900/);
  });
});
