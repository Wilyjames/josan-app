// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : un compte Disposition sans profil lit « Kein Profil hinterlegt — bitte bei der Disposition melden. » (il EST la Disposition) — à verdir par la correction dans src/lib/roles.js:903
//
// PARCOURS 040 (11.11.2026, compte Disposition dont `drole` est vide). Mesuré à
// l'écran « Mein Konto » : la bannière dit d'aller voir la Disposition, et la
// phrase juste en dessous dit « Die Rolle wird von Administrator/Geschäftsführung
// vergeben ». Le texte ne sert QUE la coque Disposition (App.jsx:3256 et :17983 ;
// la coque Mitarbeiter ne l'affiche pas).
// Correction (roles.js est à invariant de lignes : la ligne 903 se remplace,
// une pour une, par la fenêtre autorisée) :
//   export const KEIN_PROFIL_TEXT = "Kein Profil hinterlegt — bitte bei Administrator oder Geschäftsführung melden.";
// Les bancs existants ne demandent que « Profil » et > 10 caractères : ils restent verts.
import { describe, it, expect } from "vitest";
import { KEIN_PROFIL_TEXT } from "../../lib/roles.js";

describe("P040-05 · le compte sans profil sait à qui s'adresser", () => {
  it("garde : le texte dit qu'aucun profil n'est posé", () => { expect(KEIN_PROFIL_TEXT).toMatch(/Kein Profil hinterlegt/); });
  it("il n'envoie pas la Disposition chez elle-même", () => { expect(KEIN_PROFIL_TEXT).not.toMatch(/bei der Disposition/); });
  it("il nomme qui donne les rôles, comme la ligne voisine de « Mein Konto »", () => {
    expect(KEIN_PROFIL_TEXT).toMatch(/Administrator/);
    expect(KEIN_PROFIL_TEXT).toMatch(/Geschäftsführung/);
  });
});
