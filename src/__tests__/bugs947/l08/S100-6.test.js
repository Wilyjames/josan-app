// ============================================================
//  BUGS-947 · L08 · S100-6 — UN MONTANT ALLEMAND MAL LU, ET AUCUN
//  CONTROLE DERRIERE.
//
//  CONSTAT (rapport d'audit, 76b259d1c, BaustellenPostfach.jsx l.362) :
//
//    const bet = clean(betrag) === "" ? null
//      : parseFloat(String(betrag).replace(",", "."));
//
//  Mesure (la meme qu'en node, dans le rapport) : « 1.234,56 » devient
//  « 1.234.56 », que `parseFloat` TRONQUE a 1.234 — mille deux cent
//  trente-quatre euros entres comme un euro vingt-trois. Et « abc » rend NaN.
//  Dans les DEUX cas le resultat partait a `tankbelegDirektAnlegen` sans
//  aucun controle : le chantier payait un centieme de son plein, ou portait
//  en base un montant qui n'est pas un nombre.
//
//  Ce champ est ALLEMAND — son placeholder est « 0,00 » (l.539) : le point y
//  groupe les milliers, la virgule separe les decimales.
//
//  PORTE REELLE : `betragAus`, la lecture sortie du composant pour etre
//  mesurable (meme raison et meme forme que sa voisine
//  `postfachStueckeBauen`), plus une lecture de la source pour le REFUS.
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { betragAus } from "../../../modules/dateien/components/BaustellenPostfach.jsx";

const SRC = fs.readFileSync(
  new URL("../../../modules/dateien/components/BaustellenPostfach.jsx", import.meta.url), "utf8");

/** L'ancienne lecture, gardee ICI pour montrer ce qu'elle rendait. */
const alt = (x) => (String(x).trim() === "" ? null : parseFloat(String(x).replace(",", ".")));

describe("S100-6 · le montant allemand se lit comme il s'ecrit", () => {
  it("« 1.234,56 » vaut mille deux cent trente-quatre euros cinquante-six", () => {
    expect(betragAus("1.234,56")).toBe(1234.56);
    expect(alt("1.234,56"), "c'est ce que l'ancienne lecture en faisait").toBe(1.234);
  });

  it("les formes ordinaires du champ", () => {
    expect(betragAus("89,90")).toBe(89.9);
    expect(betragAus("0,00")).toBe(0);
    expect(betragAus("45")).toBe(45);
    expect(betragAus("1.234")).toBe(1234);
    expect(betragAus("1.234.567,89")).toBe(1234567.89);
    expect(betragAus(" 89,90 € ")).toBe(89.9);
    // Un champ qui ne porte que le signe de la monnaie ne porte AUCUN chiffre :
    // c'est un champ vide, pas une faute de frappe.
    expect(betragAus(" € ")).toBe(null);
  });

  it("un point SEUL suivi de deux chiffres est lu comme une virgule — le pave numerique", () => {
    // Aucun groupe de milliers ne s'ecrit « .50 » : c'est une decimale.
    expect(betragAus("12.50")).toBe(12.5);
    expect(betragAus("12.5")).toBe(12.5);
  });

  it("le champ VIDE reste permis : un Beleg peut arriver sans montant", () => {
    expect(betragAus("")).toBe(null);
    expect(betragAus("   ")).toBe(null);
    expect(betragAus(null)).toBe(null);
    expect(betragAus(undefined)).toBe(null);
  });

  it("ce qui n'est PAS un nombre se nomme NaN — et ne vaut jamais zero", () => {
    for (const mauvais of ["abc", "12abc", "1,2,3", "12 34", "-", ".", "1..2"]) {
      expect(betragAus(mauvais), `« ${mauvais} » n'est pas un montant`).toBeNaN();
      expect(betragAus(mauvais), "et surtout pas zero").not.toBe(0);
    }
  });

  it("l'ancienne lecture rendait NaN sur « abc » — et ce NaN partait au magasin", () => {
    expect(alt("abc")).toBeNaN();
  });
});

describe("S100-6 · l'ecran REFUSE d'ecrire un montant illisible", () => {
  it("le depot du Tankbeleg juge le montant, et s'arrete avec un mot", () => {
    expect(SRC).toContain("const bet = betragAus(betrag);");
    expect(SRC).toMatch(/if \(Number\.isNaN\(bet\)\) return toast && toast\(tt\("Bitte Betrag angeben\."\), "warn"\);/);
  });

  it("et il juge AVANT le depot du binaire : une faute de frappe ne laisse pas de fichier orphelin", () => {
    const i = SRC.indexOf("const addTankbeleg = async (file) => {");
    const garde = SRC.indexOf("const bet = betragAus(betrag);", i);
    const upload = SRC.indexOf("await saveFile(fileId, pf);", i);
    expect(i, "la fonction existe").toBeGreaterThan(-1);
    expect(garde, "la garde est dans cette fonction").toBeGreaterThan(i);
    expect(garde, "et elle precede saveFile").toBeLessThan(upload);
  });

  it("plus aucun parseFloat n'ecrit un montant dans cet ecran", () => {
    const lignes = SRC.split("\n").filter((l) => /parseFloat/.test(l) && !/^\s*(\/\/|\*)/.test(l));
    expect(lignes, `parseFloat restants : ${JSON.stringify(lignes)}`).toEqual([]);
  });

  it("la clef du message est une clef DEJA traduite — la campagne n'en ajoute pas", () => {
    const i18n = fs.readFileSync(new URL("../../../i18n.js", import.meta.url), "utf8");
    expect(i18n, "« Bitte Betrag angeben. » vit deja dans i18n.js").toContain('"Bitte Betrag angeben."');
  });
});
