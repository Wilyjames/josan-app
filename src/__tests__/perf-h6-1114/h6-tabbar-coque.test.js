// ============================================================
//  H6 · LA BARRE D'ONGLETS DE LA COQUE — PERF, train 41 (14.11.2026).
//  W2-k 36-10 (audit du 30.10.2026) : la barre de src/ma/MaSchlank.jsx roulait de
//  côté (overflowX: auto), coupait « Profil », tenait sous 48 px, et sautait quand
//  l'App prenait la suite. Or styles.js l.803-806 dit : « la barre d'onglets
//  appartient au cadre de l'app — aucune grammaire de module ne la redéfinit ».
//
//  POURQUOI DES STYLES EN LIGNE, et pas la classe .tabbar : la feuille styles.js
//  NE SE CHARGE QU'AVEC L'APP (son propre en-tête le dit). Pendant la coque,
//  .tabbar n'existe pas encore ; ces styles en ligne sont la SEULE barre que le
//  salarié voit. Ils reprennent donc la géométrie de .tabbar à l'identique.
//
//  POURQUOI SANS INTERRUPTEUR : c'est la correction d'un défaut constaté à
//  l'écran, et un interrupteur y serait inatteignable — la coque se rend avant que
//  la carte read_from soit lue, il vaudrait donc toujours AUS. Dit aussi dans
//  docs/schalter/perf-ma-heute-wartet.md.
//
//  Ce banc lit le TEXTE du module : la coque n'importe que le chunk de départ, on
//  ne la rend pas ici (les bancs d'écran de la coque sont r355-ma-schlank-*).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SCHLANK = fs.readFileSync(path.join(process.cwd(), "src/ma/MaSchlank.jsx"), "utf8");
const STYLES = fs.readFileSync(path.join(process.cwd(), "src/styles.js"), "utf8");
/** Le bloc `const S = { … };` de la coque, commentaires retirés. */
const S_BLOCK = (() => {
  const i = SCHLANK.indexOf("const S = {");
  return SCHLANK.slice(i, SCHLANK.indexOf("\n};", i)).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
})();
/** Le texte d'UNE clé de style (`nav`, `knopf`, …).
 *  Pas de regex en `[^}]*` ici : une valeur contient `${C.line}`, dont l'accolade
 *  fermante arrêtait la recherche avant la fin — les valeurs étaient bonnes, le
 *  banc les lisait mal (trouvé le 14.11 en l'écrivant). On coupe donc à la
 *  prochaine clé de même indentation. */
const stil = (name) => {
  const i = S_BLOCK.indexOf(`  ${name}: {`);
  if (i < 0) return "";
  const rest = S_BLOCK.slice(i + 2);
  const j = rest.search(/\n {2}[a-zA-Z_$][\w$]*:\s/);
  return j < 0 ? rest : rest.slice(0, j);
};
/** Une règle CSS de la feuille de l'app, accolades des `${…}` comprises. */
const regel = (wahl) => {
  const i = STYLES.indexOf(`${wahl}{`);
  if (i < 0) return "";
  const rest = STYLES.slice(i + wahl.length + 1);
  return rest.slice(0, rest.indexOf("}\n") >= 0 ? rest.search(/\}\s*(\n|\.|$)/) : rest.length);
};
const TABBAR = regel(".tabbar");
const TABBAR_KNOPF = regel(".tabbar button");

describe("H6 · la barre de la coque a la même place que celle de l'App", () => {
  it("① elle est en bas, fixe, centrée, 520 px au plus, z-index 30, safe-area", () => {
    const nav = stil("nav");
    expect(nav, "fixe").toMatch(/position:\s*"fixed"/);
    expect(nav, "en bas").toMatch(/bottom:\s*0/);
    expect(nav, "centrée").toMatch(/left:\s*"50%"[\s\S]*translateX\(-50%\)/);
    expect(nav, "520 px au plus").toMatch(/maxWidth:\s*520/);
    expect(nav, "au-dessus du contenu").toMatch(/zIndex:\s*30/);
    expect(nav, "safe-area du bas").toMatch(/paddingBottom:\s*"env\(safe-area-inset-bottom\)"/);
  });

  it("② et c'est bien la géométrie de .tabbar : les mêmes valeurs, pas d'autres", () => {
    expect(TABBAR, "la feuille de l'app a bien cette règle").toMatch(/position:fixed/);
    for (const [quoi, imBlatt, imSchlank] of [
      ["position", /position:fixed/, /position:\s*"fixed"/],
      ["bottom", /bottom:0/, /bottom:\s*0/],
      ["max-width", /max-width:520px/, /maxWidth:\s*520/],
      ["z-index", /z-index:30/, /zIndex:\s*30/],
    ]) {
      expect(TABBAR, `.tabbar : ${quoi}`).toMatch(imBlatt);
      expect(stil("nav"), `la coque : ${quoi}`).toMatch(imSchlank);
    }
  });

  it("③ elle NE ROULE PLUS de côté : plus d'overflowX, plus de bordure du haut seule", () => {
    expect(S_BLOCK, "un roulement de côté coupait « Profil »").not.toMatch(/overflowX/);
    expect(stil("nav"), "la barre du bas a une bordure EN HAUT").toMatch(/borderTop/);
    expect(stil("nav"), "et plus celle d'une barre du haut").not.toMatch(/borderBottom/);
  });

  it("④ chaque onglet tient 48 px au moins, se partage la largeur, et son mot ne déborde pas", () => {
    expect(stil("knopf"), "48 px : la cible tactile").toMatch(/minHeight:\s*48/);
    expect(stil("knopf"), "les sept onglets se partagent la largeur").toMatch(/flex:\s*"1 1 0"/);
    expect(stil("knopf"), "un onglet peut rétrécir sous son mot").toMatch(/minWidth:\s*0/);
    expect(stil("wort"), "le mot se coupe par des points de suspension").toMatch(/textOverflow:\s*"ellipsis"/);
    expect(stil("wort"), "sur une seule ligne").toMatch(/whiteSpace:\s*"nowrap"/);
  });

  it("⑤ la place du symbole est réservée, pour que rien ne saute quand l'App prend la suite", () => {
    expect(TABBAR_KNOPF, "l'App empile symbole puis mot").toMatch(/flex-direction:column/);
    expect(stil("knopf"), "la coque empile pareil").toMatch(/flexDirection:\s*"column"/);
    expect(stil("symbol"), "une place vide de la taille d'un symbole").toMatch(/width:\s*22,\s*height:\s*22/);
    expect(SCHLANK, "la place est posée dans le bouton, et cachée aux lecteurs d'écran")
      .toMatch(/<span aria-hidden="true" style=\{S\.symbol\} \/>/);
    expect(SCHLANK, "le mot est dans sa propre boîte").toMatch(/<span style=\{S\.wort\}>\{tt\(wort\)\}<\/span>/);
  });

  it("⑥ la coque n'importe toujours RIEN de plus (sinon elle tirerait 1,2 Mo)", () => {
    const importe = [...SCHLANK.matchAll(/^import .*?from "([^"]+)";/gm)].map((m) => m[1]);
    expect(importe.sort(), "exactement les modules du chunk de départ, et maSchale").toEqual(
      ["../components/FaulerBildschirm.jsx", "../i18n.js", "../styles/tokens.js", "./maSchale.js", "react"].sort(),
    );
  });

  it("⑦ l'écart de couleur est DIT, pas caché : le mot inactif est plus sombre que dans l'App", () => {
    // .tabbar button écrit C.slate2 (#9AA0A8) : autour de 2,3:1 sur fond clair.
    // La coque garde C.slate (#5F6672). C'est la seule chose qui peut bouger quand
    // l'App prend la suite, et la couleur de .tabbar appartient au couloir A11Y.
    expect(TABBAR_KNOPF).toMatch(/color:\$\{C\.slate2\}/);
    expect(stil("knopf"), "la coque ne descend pas sous le contraste").toMatch(/color:\s*C\.slate\b/);
    expect(SCHLANK, "et l'écart est écrit noir sur blanc dans le fichier").toMatch(/UN SEUL ÉCART, VOULU/);
  });
});
