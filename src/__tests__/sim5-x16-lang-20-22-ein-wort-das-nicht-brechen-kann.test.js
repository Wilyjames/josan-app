// ============================================================
//  SIM5 · ABW-X16-LANG-20/22 (part datencenter, POLONAIS SEUL) — UN MOT
//  QUI NE PEUT PAS SE ROMPRE DEBORDE SA CELLULE.
//  (Campagne SIM5, ligne O1, la coque ; src/styles.js m'est attribue par la
//  decision du 22.10 a 23 h 00.)
//
//  MESURE : O4. [datencenter.dokument.*]>td.no-print>div.kf-lt-akt>
//  button.linkbtn et [datencenter.fiche.oeffnen] debordent de 16 a 18 px,
//  EN POLONAIS SEULEMENT, et — c'est le detail qui dit tout — A 1440 px
//  COMME A 375 px. Ce n'est donc PAS une affaire d'etroitesse : c'est une
//  cellule plus courte qu'un MOT, a n'importe quelle largeur.
//
//  CE QUI MANQUE N'EST PAS LE REPLI, IL EST DEJA LA. `.kf-lt-akt` porte
//  flex-wrap:wrap (styles.js:3043), donc la barre renvoie ses boutons a la
//  ligne. Mais un repli passe a la ligne ENTRE deux boutons ; il ne fait
//  rien pour un bouton dont LE MOT est plus large que la cellule. Et
//  `.linkbtn` est le bouton-lien de la maison : ni fond, ni bordure, ni
//  retrait — sa boite EST son texte. Un mot polonais plus long que la
//  cellule n'a donc nulle part ou aller.
//
//  LE REMEDE EST CELUI DE LA MAISON, MOT POUR MOT. Sa note du 01.10 sur
//  `.drow .grow` nomme ce cas et sa cure : « overflow-wrap:break-word, qui
//  tient la promesse du 04.09 pour LA CHAINE SANS ESPACE, qui etait son
//  vrai cas ». C'est exactement notre cas, et la regle existe deja dans
//  cette feuille pour lui.
//
//  ET IL EST INERTE QUAND LE MOT TIENT : overflow-wrap:break-word n'agit
//  qu'a l'endroit ou il y aurait DEBORDEMENT. Il ne resserre rien, ne pose
//  aucune largeur, ne change aucun rendu qui va bien. C'est ce qui permet
//  de le poser sur une classe employee 98 fois sans rien casser ailleurs.
//
//  ⚠ ET `.dc-zahl` NE LE RECOIT PAS, DELIBEREMENT. O4 la cite dans la meme
//  mesure, mais elle porte un NOMBRE : display:inline-block, min-width:1.6em,
//  font-variant-numeric:tabular-nums, text-align:center. Rompre un nombre
//  est PIRE que de le laisser depasser — « 12 » coupe en « 1 / 2 » se lit
//  comme deux nombres. Si son depassement est reel, la cause est dans son
//  CONTENANT, pas en elle, et il faut l'ancre exacte pour le dire. Route.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const FEUILLE = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
const PLAT = FEUILLE.replace(/\$\{[^}]*\}/g, "JETON");
const declarations = (sel) =>
  [...PLAT.matchAll(new RegExp("\\n" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\{([^}]*)\\}", "g"))].map((m) => m[1]);

describe("SIM5 · X16-LANG-20/22 — un mot qui ne peut pas se rompre", () => {
  // ---------------------------------------------------------- ①
  describe("① LA BOITE DU BOUTON-LIEN EST SON TEXTE", () => {
    it("`.linkbtn` n'a ni fond, ni bordure, ni retrait", () => {
      const base = declarations(".linkbtn")[0];
      expect(base, ".linkbtn doit exister").toBeTruthy();
      expect(base).toMatch(/background:none/);
      expect(base).toMatch(/border:none/);
      expect(base).toMatch(/padding:0/);
    });
    it("et le repli de la barre existe DEJA — il n'est pas ce qui manque", () => {
      expect(declarations(".kf-lt-akt")[0]).toMatch(/flex-wrap:wrap/);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② LE REMEDE DE LA MAISON, deja ecrit pour ce cas exact", () => {
    it("`.drow .grow` le porte, et sa note nomme la chaine sans espace", () => {
      // Le selecteur se passe EN CLAIR : `declarations` l'echappe elle-meme.
      // (Deuxieme fois ce soir que je me suis pris a le pre-echapper, et
      // deuxieme rouge qui n'etait pas un fait. Note pour la suite.)
      const grow = declarations(".drow .grow")[0] || "";
      expect(grow, ".drow .grow doit exister").toBeTruthy();
      expect(grow).toMatch(/overflow-wrap:(break-word|anywhere)/);
      expect(FEUILLE, "la note du 01.10 nomme le cas, et c'est le notre")
        .toMatch(/la chaine sans espace/i);
    });
    it("`.linkbtn` le porte DESORMAIS : un mot trop long peut se rompre", () => {
      const toutes = declarations(".linkbtn");
      expect(toutes.some((d) => /overflow-wrap:break-word/.test(d)),
        "un mot polonais plus long que sa cellule n'avait nulle part ou aller").toBe(true);
    });
    it("et RIEN d'autre n'est pose : aucune largeur, aucun nowrap, aucun plafond", () => {
      const d = declarations(".linkbtn").find((x) => /overflow-wrap:break-word/.test(x)) || "";
      expect(d).not.toMatch(/white-space:nowrap/);
      expect(d).not.toMatch(/max-width:/);
      expect(d).not.toMatch(/min-width:/);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ `.dc-zahl` NE LE RECOIT PAS — on ne rompt pas un nombre", () => {
    it("elle porte bien un nombre, et le dit dans ses propres proprietes", () => {
      const d = declarations(".dc-zahl")[0] || "";
      expect(d).toMatch(/font-variant-numeric:tabular-nums/);
      expect(d).toMatch(/text-align:center/);
    });
    it("et aucune coupure n'est posee sur elle : « 12 » rompu se lit comme deux nombres", () => {
      for (const d of declarations(".dc-zahl")) {
        expect(d).not.toMatch(/overflow-wrap:(break-word|anywhere)/);
        expect(d).not.toMatch(/word-break:break-all/);
      }
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ LA REGLE DU GABARIT, apprise dans le sang le 12.09", () => {
    it("la feuille se charge et porte la cure une fois evaluee", async () => {
      const m = await import("../styles.js");
      expect(m.css.length).toBeGreaterThan(100000);
      expect(m.css).toMatch(/\.linkbtn\{[^}]*overflow-wrap:break-word/);
    });
  });
});
