// ============================================================
//  SIM5 · ABW-X16-LANG-19/23 — LE SELECTEUR DE LA BARRE DU HAUT COUPE SA
//  VALEUR. (Campagne SIM5, ligne O1, la coque. src/styles.js m'est attribue
//  par la decision du 22.10 a 23 h 00, CONSIGNES §0 bis.)
//
//  MESURE (O6, pas moi — je n'ai ni navigateur ni compte staging) :
//  header.mainbar.no-print>div.wp>div.jw>button.jw-knopf>span.jw-wert, sur
//  les ecrans bilanz, msgs et plan, en en/fr/pl/ro/tr : la valeur choisie
//  est COUPEE. Localisation (O4, verifiee de quatre facons) :
//  src/styles.js:19399 — la troncature est une regle DELIBEREE.
//
//  L'ECART N'EST PAS « IL MANQUE UNE REGLE ». C'EST QUE LA MAISON A DEJA
//  ECRIT LE REMEDE, UNE LIGNE PLUS HAUT, POUR L'AUTRE ENFANT DE LA MEME
//  BARRE. Dans le bloc @media(max-width:1020px), la note de la clause 311
//  (« UN NOM DE VUE NE SE COUPE PAS », clause 270 ③) nomme l'etalon et ses
//  DEUX fautes :
//   · faute n°1, la TRONCATURE — « ces trois proprietes le tronquaient » :
//     overflow:hidden, text-overflow:ellipsis, white-space:nowrap ;
//     remede : overflow:visible, text-overflow:clip, white-space:normal ;
//   · faute n°2, l'ECRASEMENT en colonne verticale par les voisins ;
//     remede : le plancher min-width:min(100%,18ch), « la valeur est celle
//     que l'etalon prescrit pour cette faute ».
//  `.mainbar-t` a recu les deux. `.jw-knopf` / `.jw-wert`, l'autre enfant de
//  la meme barre, n'a rien recu — et porte les TROIS proprietes de la faute
//  n°1 mot pour mot. Un remede applique a un frere et pas a l'autre n'est
//  pas un remede : c'est la famille exacte de tout mon lot X04 (« une garde
//  qui depend du chemin par lequel on arrive n'est pas une garde »).
//
//  POURQUOI LE PLANCHER NE SE POSE PAS SEUL, et c'est ce qui m'a fait lire
//  toute la chaine avant d'ecrire : .mainbar, .wp, .jw, .jw-knopf et
//  .jw-wert portent TOUS min-width:0 ou flex:1 1 auto, et AUCUN n'enveloppe
//  a la largeur de base. Un plancher sans enveloppement ne corrige rien, il
//  pousse le defaut de cote (debordement horizontal). Ici la condition est
//  DEJA REMPLIE dans ce bloc : .mainbar y porte flex-wrap:wrap et
//  row-gap:8px. Le remede de la maison est donc jouable tel quel.
//
//  ET LE BUREAU NE BOUGE PAS. La regle de :19399 reste intacte : au large,
//  l'ellipse est voulue, et rien ne l'a mesuree. « Corriger la regle a sa
//  source » veut dire la corriger LA OU LE DEFAUT VIT — dans le bloc etroit,
//  exactement ou la maison a mis le meme remede pour .mainbar-t — et non
//  recouvrir quoi que ce soit par un style en ligne dans le JSX.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");

/** Le bloc @media du mobile, de son ouverture a sa fermeture APPARIEE.
 *  ⚠ IL Y EN A PLUSIEURS — la feuille le dit elle-meme (« le second bloc
 *  @media(max-width:1020px) plus bas », note de la l. 934). Prendre le
 *  PREMIER serait la sixieme forme de la taxinomie BUGS-947 : une fenetre
 *  choisie a l'aveugle. On prend donc celui qui CONTIENT la regle citee —
 *  la borne se derive du texte vise (chantier des fenetres, 17.10). */
const corps = (i) => {
  let n = 0;
  for (let j = SRC.indexOf("{", i); j < SRC.length; j++) {
    if (SRC[j] === "{") n++;
    else if (SRC[j] === "}") { n--; if (n === 0) return SRC.slice(i, j + 1); }
  }
  return SRC.slice(i);
};
const bloc = (() => {
  const marque = "@media(max-width:1020px){";
  for (let i = SRC.indexOf(marque); i >= 0; i = SRC.indexOf(marque, i + 1)) {
    const b = corps(i);
    if (/\n\s*\.mainbar-t\{/.test(b)) return b;
  }
  return "";
})();

/** Une declaration du bloc, visee par son SELECTEUR, ou qu'il soit place.
 *  La borne d'avant est `}`, `{`, `;` ou un debut de ligne : cela isole
 *  `.mainbar{` de `.demoact .mainbar{` sans rien supposer de la MISE EN
 *  PAGE du gabarit. Et il ne faut rien en supposer : `src/styles.js` est
 *  cite PAR LIGNE (styles.js:19399 dans le routage d'O4 et d'O6, :5058,
 *  :12259, :986, :2024, :3043 pour les six autres causes de la famille,
 *  :173 et :24 dans deux bancs de la maison). Une regle AJOUTEE sur sa
 *  propre ligne decalerait toutes ces localisations : on remplace ligne
 *  pour ligne ici aussi, et le banc juge le FAIT, pas la typographie. */
const regel = (sel) => {
  const m = bloc.match(new RegExp("(?:^|[\\n{};])\\s*" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}"));
  return m ? m[1] : "";
};

/** LE LITTERAL DE L'ETALON — pas un nombre a moi. Il est lu sur la regle
 *  que la maison a deja posee, pour que le banc rougisse si l'etalon change
 *  de valeur au lieu de me croire sur parole. */
const PLANCHER = (() => {
  const m = regel(".mainbar-t").match(/min-width:(min\(100%,\d+ch\))/);
  return m ? m[1] : "";
})();

describe("SIM5 · X16-LANG-19/23 — le selecteur de la barre ne coupe plus sa valeur", () => {
  // ---------------------------------------------------------- ①
  describe("① LE PRECEDENT DE LA MAISON existe, et c'est lui qui fait loi ici", () => {
    it("le bloc du mobile existe et se ferme", () => {
      expect(bloc).not.toBe("");
      expect(bloc.endsWith("}")).toBe(true);
    });
    it("`.mainbar-t` y porte les DEUX remedes de l'etalon", () => {
      const r = regel(".mainbar-t");
      expect(r, ".mainbar-t doit etre dans ce bloc").not.toBe("");
      expect(r, "faute n°1 : la troncature est levee").toMatch(/white-space:normal/);
      expect(r).toMatch(/text-overflow:clip/);
      expect(r).toMatch(/overflow:visible/);
      expect(r, "faute n°2 : le plancher").toMatch(/min-width:min\(100%,\d+ch\)/);
    });
    it("et le plancher de l'etalon se LIT sur cette regle, il ne s'invente pas", () => {
      expect(PLANCHER).toBe("min(100%,18ch)");
    });
    it("`.mainbar` enveloppe dans ce bloc — sans quoi un plancher deborderait", () => {
      const r = regel(".mainbar");
      expect(r).toMatch(/flex-wrap:wrap/);
      expect(r).toMatch(/row-gap:\d+px/);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② L'ECART : l'autre enfant de la meme barre portait les trois proprietes de la faute n°1", () => {
    it("la regle de base de `.jw-wert` porte bien les trois — c'est elle qu'O6 a mesuree", () => {
      const base = SRC.match(/\n\.jw-wert\{([^}]*)\}/);
      expect(base, ".jw-wert doit exister hors media").not.toBeNull();
      expect(base[1]).toMatch(/overflow:hidden/);
      expect(base[1]).toMatch(/text-overflow:ellipsis/);
      expect(base[1]).toMatch(/white-space:nowrap/);
    });
    it("ET ELLE RESTE INTACTE : au large l'ellipse est voulue, rien ne l'a mesuree", () => {
      expect(SRC).toContain(".jw-wert{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}");
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ LE REMEDE, le meme que celui du frere, dans le meme bloc", () => {
    it("`.jw-wert` ne tronque plus sous 1020 px — les trois proprietes levees", () => {
      const r = regel(".jw-wert");
      expect(r, ".jw-wert doit recevoir le remede DANS le bloc du mobile").not.toBe("");
      expect(r).toMatch(/white-space:normal/);
      expect(r).toMatch(/text-overflow:clip/);
      expect(r).toMatch(/overflow:visible/);
    });
    it("`.jw-knopf` recoit le plancher de l'etalon, a la valeur de l'etalon", () => {
      const r = regel(".jw-knopf");
      expect(r, ".jw-knopf doit recevoir le plancher DANS le bloc du mobile").not.toBe("");
      expect(r).toContain("min-width:" + PLANCHER);
    });
    it("le bouton garde sa hauteur de doigt : rien ne defait min-height:44px", () => {
      expect(SRC).toMatch(/\.jw-knopf\{[^}]*min-height:44px/);
      expect(regel(".jw-knopf")).not.toMatch(/min-height:(?!44px)/);
    });
    it("AUCUN nombre neuf : le plancher pose est le littéral lu sur `.mainbar-t`", () => {
      const poses = [...bloc.matchAll(/min-width:min\(100%,(\d+)ch\)/g)].map((m) => m[1]);
      expect(poses.length).toBeGreaterThanOrEqual(2);
      expect(new Set(poses).size, "une seule valeur de plancher dans ce bloc").toBe(1);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ LA REGLE DU GABARIT, apprise dans le sang le 12.09", () => {
    it("styles.js reste un gabarit JavaScript valide et sa feuille n'est pas vide", async () => {
      const m = await import("../styles.js");
      expect(typeof m.css).toBe("string");
      expect(m.css.length).toBeGreaterThan(100000);
    });
    it("et la feuille porte bien le remede une fois le gabarit evalue", async () => {
      const m = await import("../styles.js");
      expect(m.css).toContain(".jw-wert{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}");
      expect(m.css).toMatch(/\.jw-wert\{[^}]*white-space:normal/);
    });
  });
});
