// ============================================================
//  BANC · Wortlaut 469 (08.10.2026, 2 h 24) — « chaque baustellnkasten
//  (miniature) doivent avoir la meme taille », et « si il ya plus de
//  mitarbeiter il doit avoir un systeme de scrolling dans la miniature ».
//
//  Ce banc garde la RÈGLE écrite dans styles.js : la case d'une ligne a la
//  hauteur fixe de sa densité, au bureau ET au téléphone (la règle vit hors
//  de toute requête de média, et le téléphone ne la remet pas à « auto ») ;
//  l'équipe défile à l'intérieur avec la recette de 442 et 443. La mesure
//  des hauteurs elles-mêmes est faite au navigateur (rapport du lot E).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";

const CSS = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
const a = CSS.indexOf("/* WORTLAUT 469 (08.10.2026");
const b = CSS.indexOf("/* ---- fin WORTLAUT 455, LOT E ET F ---- */");
const block = CSS.slice(a, b);
const Z = ".wm-linien .wm-linie:not(.wm-linie-neu)";

describe("Wortlaut 469 · des miniatures de même taille, l'équipe défile dedans", () => {
  it("le bloc existe et vient après le bloc du téléphone qui remettait la hauteur à auto", () => {
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(a).toBeGreaterThan(CSS.indexOf(".wm-linien .wm-zelle{height:auto;min-height:var(--wm-karte-h)}"));
  });
  it("la case a une hauteur FIXE (hauteur, minimum et maximum égaux) hors de toute requête de média", () => {
    const avantMedia = block.slice(0, block.indexOf("@media"));
    expect(avantMedia).toContain(`${Z} .wm-zelle{height:var(--wm-karte-h);min-height:var(--wm-karte-h);max-height:var(--wm-karte-h);overflow:hidden}`);
    expect(avantMedia).toContain(`${Z} .wm-card{height:100%;min-height:0;max-height:100%}`);
  });
  it("l'heure, le pied, la Nacht et la marque de copie restent hors du défilement", () => {
    expect(block).toMatch(/\.wm-card \.wm-k1,[^{]*\.wm-card \.wm-foot,[^{]*\.wm-card \.wm-bis,[^{]*\.wm-card \.wm-kopie\{flex:0 0 auto\}/);
  });
  it("l'équipe défile : barre fine, voile de fin rattrapé, le geste rendu à la page au bout", () => {
    const i = block.indexOf(`${Z} .wm-crew{`);
    const regel = block.slice(i, block.indexOf("}", i));
    // 08.10.2026 · chaîne 6 : le voile est écrit UNE fois, en propriété locale,
    // pour que le plafond des dégradés (banc p2) ne monte pas.
    // 08.10.2026 · chaîne 11 : depuis Wortlaut 507 (01b4657a8), un corps de liste DANS
    // la page porte overscroll-behavior:auto ; contain gardait le doigt au téléphone et
    // la page ne défilait plus. Le banc lisait l'ancienne valeur ; il lit la nouvelle
    // et refuse le retour de contain.
    expect(regel).not.toContain("overscroll-behavior:contain");
    for (const t of ["overflow-y:auto", "overscroll-behavior:auto", "scrollbar-width:thin", "padding-bottom:var(--sp-3)", "--wm-crew-voile:linear-gradient", "mask-image:var(--wm-crew-voile)"]) {
      expect(regel).toContain(t);
    }
  });
  it("trois densités, une hauteur chacune, au téléphone aussi", () => {
    const tel = block.slice(block.indexOf("@media (max-width:620px)"));
    expect(tel).toMatch(/\.wm-grid\.wm-zeilen\.wm-linien\{--wm-karte-h:\d+px\}/);
    expect(tel).toMatch(/\.wm-dichte-normal \.wm-grid\.wm-zeilen\.wm-linien\{--wm-karte-h:\d+px\}/);
    expect(tel).toMatch(/\.wm-dichte-uebersicht \.wm-grid\.wm-zeilen\.wm-linien\{--wm-karte-h:\d+px\}/);
  });
  it("jetons seulement : aucune couleur en dur, aucun !important", () => {
    expect(block).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
    expect(block).not.toContain("!important");
    expect(block).not.toContain("${");
  });
});
