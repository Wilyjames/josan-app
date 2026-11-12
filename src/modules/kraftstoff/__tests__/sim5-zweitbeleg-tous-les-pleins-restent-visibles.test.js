// ============================================================
//  SIM5 — O6 · KRAFTSTOFF, REGLE ① de le propriétaire (§0 bis, 22.10 23 h 45)
//  « quand on met un deuxieme tankbeleg tout les tank doivent etre bien
//    visible.. »
//  Lecture de la consigne (CONSIGNES-SIM5.md l.318) : « TOUS les Belege
//  restent visibles dans la liste ET DANS TOUT ECRAN QUI LES RESUME (aucun
//  masque, remplace ni agrege en silence) ».
// ------------------------------------------------------------
//  LE MAGASIN NE MASQUE RIEN — c'est mesure, et c'est a son honneur.
//  `belegErgaenzen` (repository.js:1301) SOMME les montants, UNIT les
//  fichiers, CONCATENE les tickets OCR et ne porte au compte que le delta ;
//  `LeitstandBelege.jsx:159` lit le PLURIEL avec repli sur le singulier et
//  pose un lien PAR fichier ; `LeitstandBelege.jsx:177` affiche chaque
//  ticket. Rien a corriger de ce cote.
//
//  LE RESUME, LUI, PERD UNE PIECE. `tankbelegeLeitstand` (logic.js:1402)
//  ne rend que `dateiId` — le PREMIER fichier. L'ecran de Zuordnung, qui
//  ne connait le Beleg que par cette ligne, montre donc UN justificatif et
//  UN montant qui est la SOMME DES DEUX. Le gestionnaire rattache le plein
//  a un Baustellenkasten sur une photo qui n'en explique qu'une part : le
//  chiffre et la piece ne se repondent plus, et c'est de l'argent.
//
//  La maison a deja l'idiome juste pour cet objet, chez le Datencenter
//  (`datencenter/logic.js:331`) : le pluriel, avec repli sur le singulier.
//  On ne fabrique donc pas une seconde autorite — on suit celle-la.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tankbelegeLeitstand } from "../logic.js";
import { LANGS, ttFor } from "../../../i18n.js";
import LeitstandZuordnung from "../components/LeitstandZuordnung.jsx";

const anfrage = (beleg, extra = {}) => ({
  id: "a-1", maId: "ma-anna", name: "Anna Muster", status: "angenommen",
  createdAt: "2026-11-06T08:00:00.000Z", zielAdresse: "Baustelle 100 SI",
  betragVorschlag: 60, betragFreigegeben: 120, beleg, ...extra,
});

// Le Beleg d'un SECOND Tankbeleg, tel que `belegErgaenzen` le laisse :
// deux fichiers, le montant somme.
const ZWEI = {
  id: "b-1", transaktionId: "t-1", status: "eingereicht",
  dateiId: "f-erst", dateien: ["f-erst", "f-zweit"],
  belegBetrag: 120, betragGesendet: 60, createdAt: "2026-11-06T09:00:00.000Z",
};
const EIN = { ...ZWEI, dateien: undefined, belegBetrag: 60 };
const OHNE = { ...ZWEI, dateiId: null, dateien: undefined };

const zeile = (beleg) => tankbelegeLeitstand({ anfragen: [anfrage(beleg)] })[0];

const rendre = (beleg) => renderToStaticMarkup(createElement(LeitstandZuordnung, {
  lt: { anfragen: [anfrage(beleg)] }, kaesten: [], zuordnung: {},
  onZuordnen: async () => {}, onAufheben: async () => {}, toast: null,
}));
const liens = (html) => (html.match(/kf-datei/g) || []).length;

describe("SIM5 O6 — regle ① : un second Tankbeleg ne disparait d'aucun resume", () => {
  it("① la ligne du Leitstand rend LES DEUX fichiers, pas seulement le premier", () => {
    expect(zeile(ZWEI).dateien,
      "le second Tankbeleg est au magasin ; un resume qui n'en montre qu'un le masque")
      .toEqual(["f-erst", "f-zweit"]);
  });

  it("② repli sur le singulier : un Beleg d'avant le pluriel garde son fichier", () => {
    expect(zeile(EIN).dateien, "l'idiome du Datencenter : le pluriel SINON le singulier")
      .toEqual(["f-erst"]);
  });

  it("③ aucun trou dans la liste : sans fichier, c'est [] et jamais [null]", () => {
    expect(zeile(OHNE).dateien,
      "un [null] fabriquerait un lien vide — un justificatif qui n'existe pas")
      .toEqual([]);
  });

  it("④ `dateiId` reste rendu tel quel — aucune regression pour l'existant", () => {
    expect(zeile(ZWEI).dateiId, "huit appelants lisent ce champ ; il ne bouge pas")
      .toBe("f-erst");
    expect(zeile(OHNE).dateiId).toBe(null);
  });

  it("⑤ l'ordre du depot est conserve : le premier justificatif reste premier", () => {
    expect(zeile({ ...ZWEI, dateien: ["f-zweit", "f-erst"] }).dateien,
      "l'ordre d'arrivee est l'histoire de la piece ; on ne la retrie pas")
      .toEqual(["f-zweit", "f-erst"]);
  });

  it("⑥ l'ecran de Zuordnung pose DEUX liens quand il y a deux justificatifs", () => {
    expect(liens(rendre(ZWEI)),
      "c'est l'ecran que nomme la consigne : « tout ecran qui les resume »")
      .toBe(2);
  });

  it("⑦ un seul justificatif donne toujours UN lien — rien n'est double", () => {
    expect(liens(rendre(EIN))).toBe(1);
  });

  it("⑧ aucun justificatif : aucun lien, et surtout pas un lien vide", () => {
    expect(liens(rendre(OHNE))).toBe(0);
  });

  it("⑨ les deux liens se DISTINGUENT — deux « Beleg-Foto » identiques ne se cliquent pas", () => {
    const html = rendre(ZWEI);
    expect(html, "sans numero, le gestionnaire ne sait pas lequel il a deja ouvert")
      .toContain("Beleg-Foto 1");
    expect(html).toContain("Beleg-Foto 2");
  });

  it("⑩ et le montant affiche reste la SOMME — c'est juste, donc les deux pieces doivent la justifier", () => {
    const html = rendre(ZWEI);
    expect(zeile(ZWEI).belegBetrag, "le Beleg est UNE piece : son montant est la somme").toBe(120);
    expect(html, "120 a l'ecran avec une seule photo de 60 : le chiffre et la piece ne se repondent plus")
      .toMatch(/120[,.]00/);
  });

  it("⑪ le libelle du lien existe dans les CINQ langues", () => {
    for (const lang of LANGS) {
      const w = ttFor(lang, "Beleg-Foto");
      expect(String(w || "").trim(), "langue " + lang).not.toBe("");
    }
  });
});
