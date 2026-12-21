// ============================================================
//  SIM5 · QM -> TANKANFRAGEN — LE QM VOIT LA FILE SANS POUVOIR LA BOUGER.
//  (Campagne SIM5, ligne O1, la coque. Route par O6, a1b2988b9 ; blocage
//  signale par le coordinateur cloud.)
//
//  CE QUI NE MARCHAIT PAS : Proprietaire a donne au QM l'acces aux Tankanfragen
//  (§0 bis du 22.10 a 23 h 20 ; `roles.js` fait au train 2, et la matrice
//  porte bien « fuel » pour `qm`). Mais `KraftstoffFuelView`
//  (App.jsx:15020) jugeait sur UNE LISTE DE PROFILS RECOPIEE —
//  ["master","chefin","kraftstoff"] — et le QM n'y etait pas : le Leitstand
//  n'etait meme pas CHARGE (`useLeitstand({enabled})`), et le retour
//  anticipe le renvoyait a la v1 (`KraftstoffView`).
//
//  LA MAISON AVAIT DEJA ECRIT LA DOCTRINE, et pour ce cas exact
//  (src/lib/roles.js:571-580, Wortlaut 263 ⑥) :
//      « Recopier leur liste ailleurs LA FERAIT DIVERGER AU PREMIER PROFIL
//        AJOUTE OU RETIRE ; on la LIT donc a la matrice, et le jour ou la
//        Geschaeftsfuehrung ouvre la vue a un quinzieme profil, la cloche
//        part aussi chez lui, SANS QU UNE LIGNE CHANGE. »
//  Le premier profil ajoute est arrive, et la liste recopiee a diverge. Ce
//  banc tient que la coque LIT la matrice.
//
//  VOIR N EST PAS AGIR, ET LES DEUX NE SE CONFONDENT PLUS. Le detail qui
//  rend ce geste delicat : la porte d ecriture
//  (`lnManagementRepository.tankbelegZuordnen`) NE VERIFIE AUCUN DROIT —
//  elle ecrit. Le droit vivait donc tout entier dans le retour anticipe de
//  la vue. Elargir ce retour sans rien d autre aurait donne au QM le
//  POUVOIR D ECRIRE sur les attributions de Tankbelege, que la matrice ne
//  lui donne pas : elle lui donne la VUE « fuel », pas le geste.
//
//  CE QUI SAUVE LE GESTE : le mode LECTURE SEULE existait deja dans
//  l enfant, et personne n a eu a le demander.
//  `KraftstoffLeitstand.jsx:55` dit `kannZuordnen = !!(onZuordnen &&
//  onAufheben)`, et ce drapeau CACHE l onglet et le panneau d attribution
//  (:99, :118) au lieu d en laisser des boutons morts — ce qui serait la
//  famille du Wortlaut 249 (un refus qui ne se dit pas). Il suffit donc de
//  ne pas passer les deux mains quand le droit d ecrire manque.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { ansichtenVon } from "../lib/roles.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
const ENFANT = lies("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx");

/** Le corps de la vue, de sa tete a la prochaine fonction au bord gauche. */
const VUE = (() => {
  const i = APP.indexOf("function KraftstoffFuelView(props){");
  if (i < 0) return "";
  const j = APP.indexOf("\nfunction ", i + 1);
  return j < 0 ? APP.slice(i) : APP.slice(i, j);
})();

describe("SIM5 · QM -> Tankanfragen — voir n'est pas agir", () => {
  // ---------------------------------------------------------- ①
  describe("① L'AUTORITE a deja tranche, et elle est UNE", () => {
    it("la matrice donne « fuel » au QM, comme aux trois autres", () => {
      for (const r of ["master", "chefin", "kraftstoff", "qm"])
        expect(ansichtenVon(r), r).toContain("fuel");
    });
    it("et elle ne le donne pas a qui n'a pas la vue", () => {
      for (const r of ["statistik", "verwaltung"])
        expect(ansichtenVon(r), r).not.toContain("fuel");
      expect(ansichtenVon("kein_profil")).toEqual([]);
    });
    it("la doctrine est ecrite dans la matrice elle-meme", () => {
      const R = lies("src/lib/roles.js");
      // La phrase court sur deux lignes du commentaire (roles.js:577-578) :
      // on vise donc un fragment CONTIGU, pas la phrase entiere.
      expect(R).toMatch(/Recopier leur liste ailleurs/i);
      expect(R).toMatch(/on la LIT donc/i);
    });
    it("`DISPO_ALLOW` reste la SEULE liste POUR LA VUE", () => {
      expect(VUE, "la vue doit exister").not.toBe("");
      // ⚠ CETTE CLAUSE S EST MORDU LA QUEUE A SA PREMIERE ECRITURE, et le
      // code avait raison contre elle : elle interdisait TOUTE liste de
      // profils dans la vue, alors que la clause ③ EXIGE que `kann` garde la
      // sienne (la matrice donne une VUE, pas un geste). Reformulee sur la
      // bonne propriete : ce qui est interdit, c est qu une liste recopiee
      // decide de ce qu on VOIT. Il n en reste donc qu une, et elle est liee
      // au droit d ECRIRE.
      const listes = [...VUE.matchAll(/\[\s*"master"\s*,\s*"chefin"\s*,\s*"kraftstoff"\s*\]/g)];
      // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ des Inhabers geht vor) : `kann` fragt schreiben.tankbeleg_zuordnung UND schreiben.dateien über darfSchreiben (Rückfall = Schreibmatrix = Katalog, Bank w4-rechte-listen-gleich-katalog) ; Standard daher master, chefin, kraftstoff UND lnb — wie Prod 85caef48e.
      //  La liste a disparu : `kann` lit les deux droits d ecriture (Schreibmatrix).
      expect(listes, "plus aucune liste : `kann` lit les deux droits d ecriture").toHaveLength(0);
      expect(VUE, "et c'est `kann` qui la porte, pas le droit de voir")
        // 10.12 — bd391de374 (constat n°8, app:fix_tranche3_1208, AUS = null comme hier) : sous AN, `kann` lit AUSSI la surcharge de la maison (stammdaten.schreibrechte), comme le Leitstand. Les deux droits et le STANDARD (null → Schreibmatrix) ne bougent pas : la réserve vaut pour le standard.
        .toContain('const kann=darfSchreiben("tankbeleg_zuordnung",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null)&&darfSchreiben("dateien",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null);');
      expect(VUE, "le droit de VOIR ne se derive d'aucune liste litterale")
        .not.toMatch(/const siehtLeitstand=\[/);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② VOIR : tout ce qui CHARGE ou AFFICHE lit la matrice", () => {
    it("le droit de VOIR se nomme, et il se lit sur la matrice", () => {
      expect(VUE).toMatch(/const siehtLeitstand=.*ansichtenVon\(drole.*\)\.includes\("fuel"\)/);
    });
    it("le Leitstand ne se charge que pour qui le voit", () => {
      expect(VUE).toContain("useLeitstand({enabled:siehtLeitstand})");
    });
    it("le volet ouvert par defaut suit la vue, pas le geste", () => {
      expect(VUE).toMatch(/useState\(siehtLeitstand\?"leitstand":"v1"\)/);
    });
    it("le retour anticipe vers la v1 suit la vue, pas le geste", () => {
      expect(VUE).toContain('if(!siehtLeitstand)return<KraftstoffView {...props}/>;');
    });
    it("et les deux lectures du volet aussi — un lecteur a besoin de ce qu'il lit", () => {
      const lectures = [...VUE.matchAll(/enabled:(siehtLeitstand|kann)\}/g)].map((m) => m[1]);
      expect(lectures.length).toBeGreaterThanOrEqual(3);
      expect(lectures.every((x) => x === "siehtLeitstand"), "aucune lecture ne reste sur le droit d'ECRIRE").toBe(true);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ AGIR : le droit d'ecrire ne bouge pas d'un pouce", () => {
    it("`kann` garde sa liste, et c'est VOULU : la matrice donne une vue, pas un geste", () => {
      // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ des Inhabers geht vor) : `kann` fragt schreiben.tankbeleg_zuordnung UND schreiben.dateien über darfSchreiben (Rückfall = Schreibmatrix = Katalog, Bank w4-rechte-listen-gleich-katalog) ; Standard daher master, chefin, kraftstoff UND lnb — wie Prod 85caef48e.
      // 10.12 — bd391de374 (constat n°8, app:fix_tranche3_1208, AUS = null comme hier) : sous AN, `kann` lit AUSSI la surcharge de la maison (stammdaten.schreibrechte), comme le Leitstand. Les deux droits et le STANDARD (null → Schreibmatrix) ne bougent pas : la réserve vaut pour le standard.
      expect(VUE).toContain('const kann=darfSchreiben("tankbeleg_zuordnung",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null)&&darfSchreiben("dateien",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null);');
      expect(VUE, "aucune liste recopiee").not.toMatch(/const kann=\[/);
    });
    it("les deux mains ne partent que si `kann` — la porte d'ecriture, elle, ne verifie rien", () => {
      expect(VUE).toMatch(/onZuordnen=\{kann\?tbZuordnen:undefined\}/);
      expect(VUE).toMatch(/onAufheben=\{kann\?tbAufheben:undefined\}/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ LE MODE LECTURE SEULE existait deja dans l'enfant", () => {
    it("il derive son pouvoir d'ecrire de la PRESENCE des deux mains", () => {
      expect(ENFANT).toMatch(/const kannZuordnen = !!\(onZuordnen && onAufheben\)/);
    });
    it("et sans elles il CACHE l'onglet et le panneau — pas de bouton mort (Wortlaut 249)", () => {
      expect(ENFANT).toMatch(/\{kannZuordnen &&/);
      expect(ENFANT).toMatch(/seg === "zuordnung" && kannZuordnen &&/);
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ LA LOI DU LAUF 4 : remplacer, jamais inserer", () => {
    it("la borne de fin du fichier cite n'a pas bouge", () => {
      const lignes = APP.split("\n");
      const BORNE = "// --- Montage assure par src/main.jsx (App deja exporte plus haut) ---";
      expect(lignes.filter((l) => l === BORNE)).toHaveLength(1);
      expect(lignes.indexOf(BORNE) + 1).toBe(22088);
    });
  });
});
