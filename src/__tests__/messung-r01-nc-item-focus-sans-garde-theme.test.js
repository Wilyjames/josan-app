// ============================================================
//  04.09.2026 (ronde 5, mesureur ecran) — NOUVEAU DEFAUT, NE PAR LA
//  CORRECTION DE 00 h 40 ELLE-MEME (R01, sonde a9-r01-lohn-monat-themen).
//
//  LE FAIT, LU DANS LA CASCADE. La regle ajoutee a 00 h 40 pour donner
//  aux surfaces cremes leur pendant sombre s'ecrit :
//
//    [data-theme=dark] .nc-item:hover,.nc-item:focus-visible{background:#1B222D}
//
//  C'est une liste de DEUX selecteurs separes par une virgule. Le
//  premier est bien garde par [data-theme=dark]. Le second,
//  « .nc-item:focus-visible », NE PORTE PLUS LE GARDE — la virgule
//  ferme la portee de l'attribut au premier selecteur seulement (CSS
//  ne propage jamais un prefixe d'un membre de liste a l'autre). La
//  regle s'applique donc SANS CONDITION DE THEME : un item de la liste
//  de notifications qui recoit le focus clavier (Tab) se peint en
//  #1B222D (encre marine sombre) MEME EN THEME CLAIR, alors que la
//  regle plus haut (l.1941) le voulait en ${"${C.skyPale}"} (creme).
//  Cascade : meme specificite (0,0,2,0 les deux), l.3857 est ECRITE
//  APRES l.1941 dans le fichier → elle GAGNE, dans les DEUX themes.
//
//  CE BANC REPRODUIT LE FAIT PAR PARSING DE LA FEUILLE, PAS PAR LECTURE
//  D'INTENTION : il retrouve la regle exacte, verifie qu'elle est bien
//  une liste a deux membres, et que SEUL le premier porte le garde de
//  theme — c'est un fait mecanique de la cascade, pas une opinion.
// ============================================================
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

describe("regression de la correction R01 00h40 — .nc-item:focus-visible sans garde de theme", () => {
  it("la regle ajoutee ce soir existe bien, telle quelle, dans styles.js", () => {
    expect(css).toMatch(
      /\[data-theme=dark\] \.nc-item:hover,\.nc-item:focus-visible\{background:#1B222D\}/
    );
  });

  it("le second membre de la liste (.nc-item:focus-visible) NE PORTE PAS [data-theme=dark] : la regle peint hors theme sombre", () => {
    const m = css.match(/\[data-theme=dark\] \.nc-item:hover,(\.nc-item:focus-visible)\{background:#1B222D\}/);
    expect(m, "la regle attendue n'a pas ete retrouvee telle quelle").not.toBeNull();
    // le second selecteur, pris seul, ne contient AUCUNE garde de theme :
    // il matche .nc-item:focus-visible partout, theme clair compris.
    expect(m[1]).toBe(".nc-item:focus-visible");
    expect(m[1].includes("[data-theme")).toBe(false);
  });

  it("cette regle non gardee est ECRITE APRES la regle claire (l.1941) : a specificite egale, elle gagne dans le theme CLAIR aussi", () => {
    const iClaire = css.indexOf(".nc-item:hover,.nc-item:focus-visible{background:");
    const iRegression = css.indexOf("[data-theme=dark] .nc-item:hover,.nc-item:focus-visible{background:#1B222D}");
    expect(iClaire).toBeGreaterThan(-1);
    expect(iRegression).toBeGreaterThan(-1);
    expect(iRegression).toBeGreaterThan(iClaire); // ordre du fichier = ordre de la cascade ici (meme specificite)
  });
});
