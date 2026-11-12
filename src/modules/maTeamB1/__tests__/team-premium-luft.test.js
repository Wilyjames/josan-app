// MA-13 · 09.11.2026 — L'AIR DU FIL ET DE LA LISTE AU BUREAU, ET LA RESPONSIVITÉ (le propriétaire, deux ordres du
// même jour : « ici c'est à rendre également premium… ça a l'air vraiment très très touffu », puis
// « attention l'app Mitarbeiter doit être responsive et s'adapter à toute taille de l'écran »).
// Ce banc lit le GÉNÉRATEUR (src/styles/ma-app.js est fabriqué) et vérifie :
//  ① la largeur de lecture (92ch la colonne, 68ch la bulle) est posée SANS borne de largeur : max()/min()
//     se replient d'eux-mêmes — un téléphone de 360 px garde son dessin, un écran de 2560 centre sa colonne ;
//  ② l'air (marges, écarts, avatars) est interpolé par clamp(), donc sans palier ni saut ;
//  ③ la saisie et les bandeaux suivent la même largeur de lecture ;
//  ④ le rendu « WhatsApp » a ses règles (lien, pastille de carte, « Mehr anzeigen »), en jetons MA ;
//  ⑤ aucune couleur écrite en dur (hex / rgb) dans tout le bloc MA-13.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const aus = readFileSync(join(M, "../../styles/ma-app.js"), "utf8");
const gen = readFileSync(join(M, "../../../scripts/maquette/palette-zu-modul.cjs"), "utf8");
const FIL = ".maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra)";
/** Le bloc MA-13 du générateur, du titre à la fin du fichier de règles. */
const bloc = gen.slice(gen.indexOf("MA-13 · 09.11.2026 · TEAM MA AU BUREAU"));

describe("Team MA · l'air, la largeur de lecture, la responsivité", () => {
  it("① la largeur de lecture est posée sans borne de largeur", () => {
    const r = FIL + ">.mx-msgs{padding-inline:max(var(--sp-3),calc((100% - 92ch) / 2));scroll-behavior:smooth}";
    expect(aus).toContain(r);
    expect(aus).toContain(FIL + ">.mx-msgs .mx-bm{max-width:min(68ch,92%)}");
    // ces deux règles ne sont PAS dans une requête de média : on les trouve avant le premier @media qui suit
    const i = aus.indexOf(r);
    const avant = aus.lastIndexOf("@media", i), ferme = aus.lastIndexOf("\n}", i);
    expect(avant === -1 || ferme > avant, "la largeur de lecture est sous un @media").toBe(true);
  });
  it("② l'air est interpolé : clamp() partout où il grandit", () => {
    for (const r of [
      FIL + ">.mx-msgs{padding-block:clamp(",
      FIL + " .mx-bb{padding:clamp(",
      FIL + ">.mx-ch-h{padding-inline:clamp(",
      ".maapp .mx-team-dk .mx-trow .mx-cav{width:clamp(",
    ]) expect(aus, r).toContain(r);
    expect(aus).toContain("--mx-team-liste-b:clamp(320px,26vw,480px)");
  });
  it("③ saisie et bandeaux suivent la largeur de lecture", () => {
    expect(aus).toContain(FIL + ">.mx-comp{width:min(100% - 2 * var(--sp-3),calc(92ch + 2 * var(--sp-2)));margin-inline:auto}");
    expect(aus).toContain(FIL + ">:is(.mx-sysm,.mx-ro,.mx-file){width:min(100% - 2 * var(--sp-3),92ch)");
  });
  it("④ le rendu WhatsApp a ses règles", () => {
    for (const s of [".maapp .mx-team-link{", ".maapp .mx-team-link[data-karte]{", ".maapp .mx-team-mehr{", ".maapp .mx-team-voll{", ".maapp .mx-team-dk .mx-team-kopfblock{"]) expect(aus, s).toContain(s);
    expect(aus).toContain('.maapp .mx-team-link[data-karte]::before{content:"➤"');
    // sombre : le lien reste lisible dans les deux thèmes
    expect(aus).toContain('[data-theme="dark"] .maapp .mx-team-link{color:var(--mx-gold)}');
  });
  it("⑤ aucune couleur écrite en dur dans le bloc MA-13", () => {
    expect(bloc.match(/#[0-9a-fA-F]{3,8}\b/g) || []).toEqual([]);
    expect(bloc.match(/\brgba?\(/g) || []).toEqual([]);
    expect(bloc.match(/\bhsla?\(/g) || []).toEqual([]);
  });
});
