// HOTFIX 14.11 — RETOUR VOULU PAR LE PROPRIÉTAIRE (deux captures de la Dispo du bureau : « les lignes doivent être minces
// et premium comme avant, remettez le CSS d'avant du Planungsassistent »).
// Ce banc REMPLACE celui du hotfix du 13.11 (376b4b99a2), qui exigeait marges 20/16 px, barre fine, colonnes, étiquettes
// 15 px, bouton 40 px, lignes .geld-banner.reihe à 16/20 px. Chacune de ses huit assertions a ici son remplaçant,
// de sens inverse : le bloc du 13.11 a disparu de la feuille. Seul le title du nom (JSX, ce n'est pas de la mise en page)
// est conservé. Le hotfix 2 (bulle « J », ligne « Frei geworden ») reste : son banc est planungsassistent-css-2.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { REFONTE_DISPO_CSS as css } from "../../styles/refonte/dispo.js";
describe("Hotfix 14.11 · le Planungsassistent et les lignes de la Dispo reprennent l'aspect mince d'avant le 13.11", () => {
  it("① plus de marge intérieure 20/16 px forcée sur la carte (.pa2)", () => {
    expect(css).not.toContain(".dispo-plan .pa2:not(.pa2-zeile){");
  });
  it("② plus de barre de défilement fine forcée ni de padding-right sur .pa2-koerper (le hotfix 2 ne garde que padding-bottom)", () => {
    expect(css).not.toContain("::-webkit-scrollbar");
    expect(css).not.toContain("scrollbar-width:thin");
    expect(css).not.toMatch(/\.dispo-plan \.pa2-koerper\{[^}]*padding-right/);
  });
  it("③ plus de colonnes forcées pour « Stunden je Person » ; le title du nom (JSX) est conservé", () => {
    expect(css).not.toContain(".dispo-plan .pa2-balken>li{");
    expect(css).not.toContain(".dispo-plan .pa2-balken-n{");
    expect(css).not.toContain(".dispo-plan .pa2-balken-z{");
    expect(readFileSync(new URL("../../modules/einsatzsteuerung/components/PlanungsVergleich.jsx", import.meta.url), "utf8"))
      .toContain('<span className="pa2-balken-n" title={p.name}>{p.name}</span>');
  });
  it("④ plus de hiérarchie forcée des titres et de la phrase d'en-tête", () => {
    expect(css).not.toContain(".dispo-plan .pa2-block-t{");
    expect(css).not.toContain(".dispo-plan .pa2-kopfsatz{");
  });
  it("⑤ plus de rythme forcé entre les sections", () => {
    expect(css).not.toContain(".dispo-plan .pa2-block+.pa2-block{");
    expect(css).not.toContain(".dispo-plan .pa2-block{");
  });
  it("⑥ plus de bouton « Entwurf zeigen » forcé", () => {
    expect(css).not.toContain(".dispo-plan .pa2-satz>.pa2-btn{");
    expect(css).not.toContain(".dispo-plan .pa2-satz>.pa2-satz-feld{");
  });
  it("⑦ les lignes .geld-banner.reihe de la Dispo ne sont plus touchées (marge, étiquette, champ, variante mobile)", () => {
    expect(css).not.toContain(".dispo-plan .geld-banner.reihe{");
    expect(css).not.toContain(".dispo-plan .geld-banner.reihe>b{");
    expect(css).not.toContain(".dispo-plan .geld-banner.reihe>.k2-in{");
    expect(css).not.toMatch(/\.dispo-plan \.geld-banner\.reihe\{padding:12px 16px\}/);
  });
  it("⑧ le bloc du 13.11 n'existe plus ; le hotfix 2 (bulle, ligne « Frei geworden ») reste seul sous sa borne", () => {
    expect(css).not.toContain("HOTFIX PROPRIÉTAIRE (capture 17:20Z)");
    expect(css).toContain("HOTFIX 2 (nav37");
    expect(css).toContain(".dispo-plan .pa2-koerper{padding-bottom:72px}");
    expect(css).toContain(".dispo-plan .pa2-zeile>.pa2-was{flex:0 0 auto;min-width:0}");
  });
  it("⑨ pastilles « … Antworten » : le .linkbtn dans une .wchip ne force plus 44 px à la souris (pastille à la taille de « 26× überfällig »), le doigt garde sa cible", () => {
    expect(css).toMatch(/@media \(pointer:fine\)\{\s*\.dispo-plan \.wchip>\.linkbtn\{[^}]*min-height:0/);
    expect(css).not.toMatch(/@media \(pointer:coarse\)\{\s*\.dispo-plan \.wchip>\.linkbtn/);
  });
});
