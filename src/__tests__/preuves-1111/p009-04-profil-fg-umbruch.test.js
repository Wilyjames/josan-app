// BANC (rouge sur la prod 145305cc56, vert avec le correctif) : un motif d'absage long sans espace sort de la carte « Meine Fahrgemeinschaft » et fait défiler
//   toute la page en largeur — à verdir par la correction dans src/modules/ma-profil/profilStil.js:35
//   (`.maapp .mx-prof-fg small{…;overflow-wrap:anywhere}`).
// ============================================================
//  PARCOURS 009 (11.11.2026) · P009-04 · Mitarbeiter, Profil › Fahrgemeinschaft › « Kann nicht mitfahren »
//  avec un motif collé sans espace (un lien, un texte copié). Mesuré au navigateur : `small` 21 010 px de
//  contenu pour 302 px de boîte ; `body.scrollWidth` 21 054 px à 390 px de large, 21 903 px à 1366 px.
//  Le dépôt n'a pas de moteur de mise en page : ce banc applique la feuille du Profil TELLE QU'ELLE EST
//  INJECTÉE (`PROFIL_STIL`, parsée par postcss) à l'élément de la ligne de motif, et lit la valeur
//  résultante de `overflow-wrap` / `word-break` (dernière règle qui s'applique gagne, comme la cascade).
// ============================================================
import { describe, it, expect } from "vitest";
import postcss from "postcss";
import { PROFIL_STIL } from "../../modules/ma-profil/profilStil.js";

/** Les déclarations que reçoit `.maapp .mx-prof-fg small` (sélecteurs à l'identique ou plus larges). */
function berechnet(css, ziele) {
  const aus = {};
  postcss.parse(css).walkRules((r) => {
    if (!r.selectors.some((s) => ziele.includes(s.trim().replace(/\s+/g, " ")))) return;
    r.walkDecls((d) => { aus[d.prop] = d.value; });
  });
  return aus;
}

describe("PARCOURS 009 · P009-04 · la ligne de motif se coupe dans la carte", () => {
  it("`.mx-prof-fg small` coupe un mot trop long (overflow-wrap anywhere / break-word, ou word-break)", () => {
    const st = berechnet(PROFIL_STIL, [".maapp .mx-prof-fg small", ".mx-prof-fg small", ".maapp .mx-prof-fg", ".mx-prof-fg"]);
    const bricht = ["anywhere", "break-word"].includes(st["overflow-wrap"]) || ["anywhere", "break-word"].includes(st["word-wrap"])
      || ["break-all", "break-word"].includes(st["word-break"]);
    expect(bricht, JSON.stringify(st)).toBe(true);
  });
});
