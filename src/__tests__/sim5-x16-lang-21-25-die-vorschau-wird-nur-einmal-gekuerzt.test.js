// ============================================================
//  SIM5 · ABW-X16-LANG-21/25, volet `span.mi-body>em` — DEUX COUPES POUR
//  UN SEUL BESOIN, ET LA FIXE NE DIT PAS QU'ELLE COUPE.
//  (Campagne SIM5, ligne O1, la coque. src/styles.js et src/legacy/App.jsx
//  me sont tous deux attribues — decision du 22.10 a 23 h 00.)
//
//  MESURE : O7 (ABW-X16-LANG-21/25, libelles coupes). Localisation, aux
//  DEUX endroits, par O7 lui-meme : src/legacy/App.jsx:13829 (slice(0,34)
//  DANS le JSX) ET src/styles.js:986 (.mi-body em, l'ellipse).
//
//  L'APERCU DU FIL EST DONC COUPE DEUX FOIS :
//   · par la FEUILLE, a la largeur disponible — white-space:nowrap,
//     overflow:hidden, text-overflow:ellipsis. Cette coupe-la SE VOIT (les
//     trois points) et elle s'adapte a l'ecran : c'est le bon mecanisme, et
//     c'est l'autorite de la maison pour cette tache.
//   · par le GABARIT, a 34 caracteres, quelle que soit la largeur.
//
//  ET C'EST LA COUPE FIXE QUI EST LE DEFAUT, pas l'ellipse. Au telephone,
//  la feuille coupe AVANT 34 caracteres : la tranche est invisible. Au
//  bureau, elle coupe a 34 alors qu'il reste de la place — et comme le
//  texte tranche TIENT desormais dans sa boite, l'ellipse ne parait PAS.
//  Le lecteur voit une phrase qui s'arrete net, sans le moindre signe
//  qu'elle continue. C'EST UNE COUPE MUETTE, et c'est exactement la famille
//  de tout mon lot de ce soir : non pas un acte sans garde, mais une verite
//  que l'ecran tait.
//
//  RIEN N'EST PERDU EN OTANT LA TRANCHE : la balise porte deja
//  title={last.text} — le texte ENTIER est deja dans le DOM, la coupe fixe
//  ne l'economisait meme pas. On ote donc le RECOUVREMENT et on laisse
//  l'autorite faire son travail : « corriger la regle a sa source, jamais
//  la recouvrir » (PERIMETRES-SIM5:103, et la decision du 22.10 a 23 h 00).
//
//  CE QUE CE BANC NE PROUVE PAS, ET QUE JE NE CONSTRUIS PAS A L'AVEUGLE :
//  `.mi-body` porte `flex:1;min-width:0` sans plancher — la forme que la
//  maison a diagnostiquee a `.drow .grow` (faute n 2 de l'etalon). Mais ses
//  voisins sont un avatar de 36 px et une date de cinq caracteres : un
//  ECRASEMENT demande un voisin LARGE, et aucune mesure n'en montre un ici.
//  Je ne pose donc pas ce plancher : il faudrait de surcroit un
//  enveloppement que `.msgs-item` n'a pas, et faire passer une ligne de
//  liste sur deux lignes est une decision de produit. Routee, pas devinee.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { appMitMsgsView } from "./t36/appMitMsgsView.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = appMitMsgsView();   // T36 W3 : MsgsView vit dans modules/mitteilungen ; App.jsx lu avec MsgsView remis à sa place (réécriture déclarée)
const FEUILLE = lies("src/styles.js");

/** La ligne de l'apercu, visee par son CONTENU. */
const APERCU = (() => {
  const i = APP.indexOf('<em title={last?last.text:undefined}>');
  if (i < 0) return "";
  const j = APP.indexOf("\n", i);
  return j < 0 ? APP.slice(i) : APP.slice(i, j);
})();

describe("SIM5 · X16-LANG-21/25 — l'apercu du fil n'est coupe qu'une fois", () => {
  // ---------------------------------------------------------- ①
  describe("① L'AUTORITE est la feuille, et elle est en place", () => {
    it("`.mi-body em` porte le mecanisme qui s'adapte a la largeur ET qui se voit", () => {
      const r = FEUILLE.match(/\n\.mi-body em\{([^}]*)\}/);
      expect(r, ".mi-body em doit exister dans la feuille").not.toBeNull();
      expect(r[1]).toMatch(/text-overflow:ellipsis/);
      expect(r[1]).toMatch(/overflow:hidden/);
      expect(r[1]).toMatch(/white-space:nowrap/);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② RIEN N'EST PERDU : le texte entier est deja dans la balise", () => {
    it("l'apercu existe et porte le texte COMPLET en `title`", () => {
      expect(APERCU).not.toBe("");
      expect(APERCU).toContain("title={last?last.text:undefined}");
    });
    // Inhaber 04.11 (Profil LN) : « — noch keine Nachrichten — » stand in
    // JEDER Zeile. Ohne Nachricht zeigt die Zeile jetzt nur den Namen (keine
    // Unterzeile) — und nichts wird abgeschnitten : die Zeile ist leer, nicht
    // gekürzt. Die Personen mit Nachrichten stehen oben (chatListe.js).
    it("et le vide ne repete plus une phrase dans chaque ligne (Inhaber 04.11)", () => {
      expect(APERCU).not.toContain("noch keine Nachrichten");
      expect(APP).toContain("{last&&<em title={last?last.text:undefined}>");
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ L'ECART : le gabarit ne coupe plus de son cote", () => {
    it("plus aucune tranche fixe sur le texte de l'apercu", () => {
      expect(APERCU, "slice(0,n) dans le JSX est la coupe MUETTE").not.toMatch(/\.slice\(0\s*,\s*\d+\)/);
    });
    it("le prefixe « Du: » est garde — il nomme l'auteur, il ne coupe rien", () => {
      expect(APERCU).toContain('last.from==="dispo"?"Du: ":""');
    });
    it("et le texte part ENTIER a l'ecran, la feuille decidant seule de la coupe", () => {
      expect(APERCU).toMatch(/\+last\.text\b/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ AUCUNE SECONDE AUTORITE sur cette ligne de liste", () => {
    it("ni la date ni le reste de la rangee ne tranchent au caractere", () => {
      const i = APP.indexOf('<button key={m.id} className={"msgs-item"');
      expect(i).toBeGreaterThan(0);
      const rangee = APP.slice(i, APP.indexOf("</button>", i));
      expect(rangee).not.toMatch(/\.slice\(0\s*,\s*\d+\)/);
      expect(rangee).toMatch(/className="mi-body"/);
    });
    it("le gabarit de la feuille se charge toujours (regle du 12.09)", async () => {
      const m = await import("../styles.js");
      expect(m.css.length).toBeGreaterThan(100000);
      expect(m.css).toMatch(/\.mi-body em\{[^}]*text-overflow:ellipsis/);
    });
  });
});
