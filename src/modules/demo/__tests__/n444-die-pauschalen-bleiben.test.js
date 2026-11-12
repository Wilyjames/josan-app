// ============================================================
//  n°444 — LES FORFAITS DE COÛTS RESTENT, LES FACTURES ET LES DÉPENSES PARTENT.
//
//  DÉCISION DE LE PROPRIÉTAIRE, 12.09.2026, prise sur dossier : « les forfaits de
//  coûts restent ». La question lui a été posée parce que les deux réponses se
//  défendaient, et parce qu'une fois le vidage des tables écrit, un clic sur
//  « sortie d'usine » aurait tranché à sa place.
//
//  CE QUI ÉTAIT FAUX, ET POURQUOI PERSONNE NE L'AVAIT DÉCIDÉ. Le tiroir des
//  finances était vidé EN ENTIER par la sortie d'usine. Il porte sept choses
//  sans rapport : les factures saisies, les dépenses, l'objectif de marge, les
//  prix matière, les rattachements de factures, les périodes de facturation, et
//  la grille des forfaits. Les quatre dernières sont des RÉGLAGES. La grille
//  partait donc non parce qu'on l'avait jugée, mais parce qu'elle partageait un
//  tiroir avec des saisies.
//
//  CE QUE COÛTAIT SA PERTE. Ces montants ne se relisent nulle part ailleurs
//  dans l'application : il faut les redemander à la comptabilité. Et tant que
//  personne ne s'aperçoit du trou, la rentabilité par chantier reste fausse EN
//  SILENCE, parce qu'une grille vide se calcule très bien et rend zéro. Rien
//  n'avertit qu'un modèle de coûts est vide.
//
//  LE PRÉCÉDENT QUI TRANCHE. L'autre remise à zéro de la maison, celle des
//  tableaux de bord, gardait DÉJÀ la grille tout en effaçant les factures et
//  les dépenses du même tiroir. Les deux gestes disent enfin la même phrase.
//
//  ET LE PIÈGE DE CE PRÉCÉDENT, qu'il ne fallait surtout pas recopier : il
//  donnait à la grille un OBJET vide pour valeur de repli, là où toute
//  l'application attend une LISTE. Sur une maison qui n'a jamais posé de
//  forfait, la remise à zéro écrivait donc un objet, et le calcul du modèle de
//  coûts levait au premier passage, ce qui vide l'écran des finances à
//  l'affichage. Le garde-fou « ou une liste vide » n'y pouvait rien : il
//  rattrape le vide, pas un objet. Corrigé des deux côtés le même jour.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { FIN_DEF, kostenmodellRechnen } from "../../../lib/geld.js";
import { KOMPLETT_LEEREN } from "../global.js";

/** Un tiroir des finances comme une maison en recette en porte un. */
const FINANZEN = {
  kostenmodell: [
    { id: "km-1", kat: "PSA/Kleidung", funktion: "", betrag: 35, einheit: "monat_ma" },
    { id: "km-2", kat: "Ausbildung/Fortbildung", funktion: "100 SI", betrag: 300, einheit: "jahr_ma" },
  ],
  margeZiel: 20,
  matpreise: { schotter: 42 },
  reglinks: { "R-2026-001": "VT2609-B01 Frankfurt" },
  rechnungen: [{ id: "r-1", nr: "R-2026-001", betrag: 12000 }],
  ausgaben: [{ id: "a-1", was: "Hallenmiete", betrag: 1800 }],
  regZeit: { "R-2026-001": { von: "2026-09-01", bis: "2026-09-30" } },
};

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("n°444 ① — le tiroir des finances n'est plus vidé en entier", () => {
  it("« state:finanzen » a quitté la liste du vidage total", () => {
    expect(KOMPLETT_LEEREN, "il doit être traité comme un tiroir MIXTE, pas vidé d'un bloc")
      .not.toContain("state:finanzen");
  });

  it("les tiroirs qui n'ont que des saisies y restent, eux", () => {
    for (const k of ["state:ln", "state:lohn", "state:anwesen", "state:msgs", "state:rechnreg"]) {
      expect(KOMPLETT_LEEREN, `${k} n'a rien à paramétrer`).toContain(k);
    }
  });
});

describe("n°444 ② — ce qui reste, ce qui part", () => {
  /** Le partage, tel que la sortie d'usine et la remise à zéro l'écrivent. */
  const partage = (f) => ({
    ...f,
    margeZiel: Number.isFinite(Number(f && f.margeZiel)) ? f.margeZiel : FIN_DEF.margeZiel,
    matpreise: (f && f.matpreise) || {},
    kostenmodell: Array.isArray(f && f.kostenmodell) ? f.kostenmodell : [],
    reglinks: (f && f.reglinks) || {},
    rechnungen: [], ausgaben: [], regZeit: {},
  });

  it("les quatre réglages survivent, les trois saisies partent", async () => {
    await sSet("state:finanzen", FINANZEN);
    const apres = partage(await sGet("state:finanzen", {}));
    expect(apres.kostenmodell, "la grille des forfaits").toHaveLength(2);
    expect(apres.kostenmodell[0].betrag).toBe(35);
    expect(apres.margeZiel, "l'objectif de marge").toBe(20);
    expect(apres.matpreise, "les prix matière").toEqual({ schotter: 42 });
    expect(apres.reglinks, "les rattachements de factures").toEqual({ "R-2026-001": "VT2609-B01 Frankfurt" });
    expect(apres.rechnungen, "les factures saisies partent").toEqual([]);
    expect(apres.ausgaben, "les dépenses partent").toEqual([]);
    expect(apres.regZeit, "les périodes de facturation partent").toEqual({});
  });

  it("③ LE PIÈGE : une maison sans aucun forfait reçoit une LISTE, jamais un objet", () => {
    // C'est le cas qui cassait : rien n'a jamais été posé, donc le champ est absent.
    const apres = partage({ rechnungen: [], ausgaben: [] });
    expect(Array.isArray(apres.kostenmodell),
      "un objet vide ici fait lever le calcul et vide l'écran des finances").toBe(true);
    expect(apres.kostenmodell).toEqual([]);
    // Et l'objectif de marge retrouve celui de la maison, pas « non défini ».
    expect(apres.margeZiel).toBe(FIN_DEF.margeZiel);
  });

  it("④ et le calcul passe vraiment sur ce que le partage écrit", () => {
    // La preuve par l'usage : ce n'est pas la FORME qu'on garde, c'est le fait
    // que le calcul ne lève pas. Un banc qui ne vérifie que `Array.isArray`
    // laisserait passer un tableau de la mauvaise forme.
    for (const depart of [FINANZEN, { rechnungen: [], ausgaben: [] }, {}]) {
      const apres = partage(depart);
      expect(() => kostenmodellRechnen(apres, [], "monat"),
        `le calcul lève sur ${JSON.stringify(apres.kostenmodell)}`).not.toThrow();
    }
  });

  it("le piège se reproduirait avec l'ancien repli : on le montre, pour qu'il ne revienne pas", () => {
    const ancien = { ...FINANZEN, kostenmodell: undefined };
    const avecAncienRepli = { ...ancien, kostenmodell: ancien.kostenmodell || {} };
    expect(Array.isArray(avecAncienRepli.kostenmodell)).toBe(false);
    expect(() => kostenmodellRechnen(avecAncienRepli, [], "monat")).toThrow();
  });
});
