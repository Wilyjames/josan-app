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

// ============================================================
//  05.09.2026 (verificateur de la vague « front-end premium ») — LE DEFAUT EST
//  PAYE, LE BANC CHANGE DE SENS.
//
//  Ce banc a ete ecrit pour REPRODUIRE le defaut : il exigeait de retrouver la
//  regle fautive telle quelle. La feuille porte desormais, aux deux endroits
//  concernes (styles.js l.2001 et l.3907) :
//
//    [data-theme=dark] .nc-item:hover,[data-theme=dark] .nc-item:focus-visible{…}
//
//  — chaque membre de la liste porte SON garde. Un banc qui exige la presence
//  d'un defaut repare rougit pour de bonnes nouvelles, et le jour ou quelqu'un
//  le rend vert il RECREE le defaut. Il mesure donc maintenant la REPARATION :
//  aucune regle sombre du .nc-item ne laisse un membre de liste sans garde, et
//  la regle claire (l.1955) reste la seule a peindre le theme clair.
//  Le fait mecanique enonce en tete de fichier ne change pas d'un mot : en CSS,
//  la virgule ferme la portee d'un prefixe. C'est cela qui est desormais tenu.
// ============================================================
describe("R01 00h40, REPARE — aucun membre de liste .nc-item ne peint hors de son theme", () => {
  /** Toutes les regles de la feuille dont le bloc nomme .nc-item:hover ou
   *  .nc-item:focus-visible, decoupees en membres de liste. */
  // les commentaires de la feuille sont retires AVANT le decoupage : sans cela
  // un commentaire pose juste au-dessus d'une regle entre dans son selecteur.
  const feuille = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const regles = [...feuille.matchAll(/([^{}]*\.nc-item:(?:hover|focus-visible)[^{}]*)\{([^{}]*)\}/g)]
    .map((m) => ({ selecteur: m[1].trim(), corps: m[2], membres: m[1].split(",").map((s) => s.trim()) }));

  it("la feuille porte bien les regles du .nc-item survole ou focalise", () => {
    expect(regles.length, "plus aucune regle .nc-item : le banc ne mesurerait plus rien")
      .toBeGreaterThanOrEqual(3);
  });

  it("le defaut d'origine n'existe plus : la regle a UN SEUL garde pour DEUX membres a disparu", () => {
    expect(css, "la regle fautive du 04.09 est revenue")
      .not.toMatch(/\[data-theme=dark\] \.nc-item:hover,\.nc-item:focus-visible\{/);
  });

  it("dans une regle gardee, CHAQUE membre porte son propre [data-theme=…]", () => {
    const fautes = [];
    for (const r of regles) {
      if (!r.selecteur.includes("[data-theme")) continue;   // regle du theme clair : rien a garder
      for (const membre of r.membres)
        if (!membre.includes("[data-theme")) fautes.push(`${r.selecteur} -> « ${membre} » sans garde`);
    }
    expect(fautes, "la virgule ferme la portee du prefixe : un membre nu peint dans les DEUX themes")
      .toEqual([]);
  });

  it("la regle du theme CLAIR existe et reste la seule sans garde", () => {
    const claires = regles.filter((r) => !r.selecteur.includes("[data-theme"));
    expect(claires.length, "la regle claire de l.1955 a disparu").toBeGreaterThanOrEqual(1);
    for (const r of claires)
      expect(r.corps, `${r.selecteur} : le theme clair ne peint pas en encre sombre`)
        .not.toMatch(/#1B2(22D|430)/i);
  });
});
