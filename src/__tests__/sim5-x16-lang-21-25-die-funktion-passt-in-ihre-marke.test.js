// ============================================================
//  SIM5 · ABW-X16-LANG-21/25, volet `em.wm-fn` — LA MARQUE DE FONCTION
//  ETAIT PLAFONNEE A 44 px, ET LE PLUS LONG CODE DE LA MAISON N Y TIENT PAS.
//  (Campagne SIM5, ligne O1, la coque ; src/styles.js m'est attribue par la
//  decision du 22.10 a 23 h 00.)
//
//  MESURE : O6 (ABW-X16-LANG-21/25) — [wochenplan.besetzung]>div.wm-crow>
//  em.wm-fn, ecran plan, libelle coupe, et la MEME forme dans les six
//  langues. C'est coherent et ce n'est pas une surprise : le JSX
//  (App.jsx:6744) peint `t.fn.replace(/\b\d+\s+/g,"")`, c'est-a-dire la
//  partie MOT du code de fonction, qui n'est PAS traduite (verdict de ce
//  lot : « BUEP » et « HELFER » sont des CODES, lib/funktionen.js, et les
//  traduire casserait l'empreinte des fonctions). Le meme mot allemand
//  partout, donc le meme defaut partout.
//
//  LE COMPTE, calcule ici et non ecrit a la main : les 26 fonctions de la
//  maison, leur partie mot obtenue par LE MEME remplacement que le JSX. La
//  plus longue fait HUIT signes (« ATWS BED »). Le plafond etait de 44 px
//  pour une police de 11 px (--fs-3xs) en graisse 700 avec
//  letter-spacing:.03em : huit signes capitaux n'y tiennent par aucune
//  metrique plausible, et ils s'ellipsaient.
//
//  LE RECOURS NE SUFFIT PAS, ET LA MAISON L'A DEJA JUGE : la balise porte
//  `title={t.fn}`, mais « un title ne se survole pas au doigt » — ce sont
//  ses mots, dans la note du 12.10 sur le champ de date, et la clause 474
//  demande le responsive mesure a 360, 375 et 412 px.
//
//  LE PLAFOND PASSE DONC DE 44 px A 9ch : la meme borne, mais dans l'unite
//  qui SUIT LA POLICE, comme la maison le fait partout ailleurs (11ch, 14ch,
//  18ch). Une borne absolue en pixels pour un contenu compte en signes est
//  precisement ce qui a produit ce defaut.
//
//  ⚠ CE QUE CE BANC NE TRANCHE PAS, et qui est route :
//  `.wm-fn` est declaree DEUX FOIS a specificite egale (styles.js:615 et
//  :15073), et la seconde gagne sur tout ce qu'elle redeclare. Le rendu
//  d'aujourd'hui est donc un HYBRIDE que personne n'a dessine : le fond
//  d'or pale, le retrait et l'arrondi viennent de la base ; la teinte
//  ardoise, la graisse 700 et le plafond viennent de la seconde, dont TOUTES
//  les voisines sont prefixees `.wm-linien`. La maison a deja paye cet
//  accident (note du :636 : « une seconde ecriture ... gagne a chaque
//  fois »). Savoir laquelle des deux est la vraie est une decision de
//  dessin, pas une lecture de source : routee, pas devinee. Ce banc ne
//  tient que le COMPTE, qui est vrai dans les deux lectures.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import * as FUNKTIONEN from "../lib/funktionen.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const FEUILLE = lies("src/styles.js");
const APP = lies("src/legacy/App.jsx");
/** Interpolations du gabarit neutralisees avant toute lecture. */
const PLAT = FEUILLE.replace(/\$\{[^}]*\}/g, "JETON");

/** Toutes les declarations de `.wm-fn` au bord gauche, dans l'ordre. */
const DECLARATIONS = [...PLAT.matchAll(/\n\.wm-fn\{([^}]*)\}/g)].map((m) => m[1]);

/** LE MOT DE LA FONCTION, par le MEME remplacement que App.jsx:6744. */
const motDeFonction = (s) => String(s).replace(/\b\d+\s+/g, "");
const FONCTIONS = [...new Set(
  Object.values(FUNKTIONEN).flat().filter((x) => typeof x === "string").map(motDeFonction),
)].filter(Boolean);
const LA_PLUS_LONGUE = FONCTIONS.reduce((a, b) => (b.length > a.length ? b : a), "");

describe("SIM5 · X16-LANG-21/25 — la fonction tient dans sa marque", () => {
  // ---------------------------------------------------------- ①
  describe("① LE COMPTE, calcule depuis les fonctions de la maison", () => {
    it("le JSX peint bien la partie MOT du code, pas le code entier", () => {
      expect(APP).toContain('className="wm-fn" title={t.fn||""}');
      expect(APP).toContain('t.fn.replace(/\\b\\d+\\s+/g,"")');
    });
    it("la maison a ses fonctions, et la plus longue fait huit signes", () => {
      expect(FONCTIONS.length).toBeGreaterThanOrEqual(20);
      expect(LA_PLUS_LONGUE.length).toBe(8);
      expect(LA_PLUS_LONGUE).toBe("ATWS BED");
    });
    it("et le recours existe mais ne remplace rien : un title ne se survole pas au doigt", () => {
      expect(APP).toMatch(/title=\{t\.fn\|\|""\}/);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② LE PLAFOND suit la police, et admet le plus long code", () => {
    it("`.wm-fn` est plafonnee dans une unite de SIGNES, pas en pixels absolus", () => {
      const avecPlafond = DECLARATIONS.filter((d) => /max-width:/.test(d));
      expect(avecPlafond.length, "une declaration de .wm-fn doit porter le plafond").toBeGreaterThan(0);
      for (const d of avecPlafond) {
        expect(d, "un plafond en px pour un contenu compte en signes est la cause de ce defaut")
          .not.toMatch(/max-width:\d+px/);
        expect(d).toMatch(/max-width:\d+ch/);
      }
    });
    it("et il laisse passer les huit signes du plus long code", () => {
      const d = DECLARATIONS.find((x) => /max-width:\d+ch/.test(x)) || "";
      const n = Number((d.match(/max-width:(\d+)ch/) || [])[1]);
      expect(n, "le plafond doit admettre le plus long code de la maison").toBeGreaterThanOrEqual(LA_PLUS_LONGUE.length);
    });
    it("l'ellipse reste — on ne promet pas l'infini, on admet le plus long VRAI contenu", () => {
      const d = DECLARATIONS.find((x) => /max-width:\d+ch/.test(x)) || "";
      expect(d).toMatch(/text-overflow:ellipsis/);
      expect(d).toMatch(/overflow:hidden/);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ L'HYBRIDE est CONSTATE, pas tranche (il est route)", () => {
    it("`.wm-fn` est bien declaree deux fois, a specificite egale", () => {
      expect(DECLARATIONS.length, "deux ecritures au bord gauche : c'est le constat routе").toBe(2);
    });
    it("la base garde ce que la seconde ne redeclare pas", () => {
      const base = DECLARATIONS[0];
      expect(base).toMatch(/white-space:nowrap/);
      expect(base).toMatch(/flex-shrink:0/);
      expect(base).toMatch(/border-radius:/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ LA REGLE DU GABARIT, apprise dans le sang le 12.09", () => {
    it("la feuille se charge et porte le plafond une fois evaluee", async () => {
      const m = await import("../styles.js");
      expect(m.css.length).toBeGreaterThan(100000);
      expect(m.css).toMatch(/\.wm-fn\{[^}]*max-width:\d+ch/);
    });
  });
});
