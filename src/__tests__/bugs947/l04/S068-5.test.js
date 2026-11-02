// ============================================================
//  BUGS-947 · L04 · S068-5 (MEDIUM) — LE MEME DEFAUT, VU DE L'ECRAN.
//
//  Meme cause que S068-4 : `telHref` jugeait la place du « + » AVANT de
//  couper les blancs. Ce banc le prend par le bout qui coute : la valeur
//  telle qu'un champ libre la stocke. La maison ecrit les telephones dans des
//  champs LIBRES (Wortlaut 45), et un blanc de tete y est invisible a l'ecran.
//
//  Il verifie donc que deux lignes du repertoire qui NOMMENT le meme homme
//  mènent au meme appel, quel que soit le blanc qui traine.
// ============================================================
import { describe, it, expect } from "vitest";
import { telHref, waHref, mailHref } from "../../../lib/kontakt.js";

const LIGNES = [
  "+49 171 1234567",
  " +49 171 1234567",
  "  +49 171 1234567  ",
  "\t+49 171 1234567\n",
];

describe("S068-5 · le blanc invisible du champ libre ne detourne plus l'appel", () => {
  it("① les quatre ecritures du MEME numero donnent le MEME lien tel:", () => {
    const liens = new Set(LIGNES.map(telHref));
    expect([...liens]).toEqual(["tel:+491711234567"]);
  });

  it("② et aucune ne perd l'indicatif pays", () => {
    for (const l of LIGNES) {
      expect(telHref(l), JSON.stringify(l)).toContain("+49");
      expect(telHref(l), JSON.stringify(l)).not.toBe("tel:491711234567");
    }
  });

  it("③ les deux autres portes de ce fichier etaient deja propres", () => {
    // `waHref` passe par `normTel`, qui trim implicitement en retirant les
    // non-chiffres ; `mailHref` trim deja. On les epingle pour que le jour ou
    // l'une change, ce banc le dise.
    expect(waHref(" +49 171 1234567")).toBe(waHref("+49 171 1234567"));
    expect(mailHref("  anna@josan.de ")).toBe("mailto:anna@josan.de");
    expect(waHref("  ")).toBe("");
    expect(mailHref("  ")).toBe("");
  });
});
