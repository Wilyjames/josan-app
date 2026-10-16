// ============================================================
//  BUGS-947 / L12 · S203-1 et S203-2 (MEDIUM) — « UN MILLIER PERDU PAR UN
//  POINT ».
//
//  `zahl` est la lecture des montants de l'ecran Verwaltung : le cout d'une
//  Schulung (l.1410), la position de cout (l.2099), la Verpflegung
//  (l.2079), la commande PSA (l.2601) et les trois compteurs d'Urlaub
//  (l.1773-1774). Elle faisait :
//
//      parseFloat(String(s).replace(",", "."))
//
//  Sur « 1.234,50 » cela rend la chaine « 1.234.50 », et `parseFloat`
//  s'arrete au deuxieme point : 1,234 EUR au lieu de 1 234,50 EUR. Mille
//  fois trop petit, sans une erreur, dans un champ qui porte de l'argent.
//  Le point est le separateur des MILLIERS en allemand : il tombe d'abord.
//
//  CE QUE CE BANC TIENT AUSSI, et c'est la moitie qui compte : la graphie
//  CANONIQUE ne doit pas se mettre a mentir dans l'autre sens. Les six
//  appelants lisent des `<input type="number">`, dont la valeur est
//  toujours « 12.5 », et l'edition d'une Schulung y pose le NOMBRE du
//  magasin (`setForm({ ...s, kosten: s.kosten })`, l.1559). Depouiller les
//  points sans condition y lirait 125 — un facteur dix sur un cout de
//  formation, c'est-a-dire la meme panne dans l'autre sens. La virgule
//  decide : avec elle, le point est un millier ; sans elle, il est la
//  decimale.
// ============================================================
import { describe, it, expect } from "vitest";
import { zahl } from "../../../modules/verwaltung/components/VerwaltungBereich.jsx";

describe("S203-1 · la graphie allemande se lit en entier", () => {
  it("« 1.234,50 » vaut mille deux cent trente-quatre euros cinquante", () => {
    expect(zahl("1.234,50")).toBe(1234.5);
  });
  it("…et deux points de milliers aussi", () => {
    expect(zahl("1.234.567,89")).toBe(1234567.89);
  });
  it("la virgule seule marchait deja, et marche encore", () => {
    expect(zahl("1234,50")).toBe(1234.5);
    expect(zahl("12,5")).toBe(12.5);
  });
  it("un millier sans decimale", () => {
    expect(zahl("1.234,00")).toBe(1234);
  });
});

describe("S203-2 · la graphie CANONIQUE ne se met pas a mentir", () => {
  it("« 12.5 » reste douze euros cinquante — jamais 125", () => {
    expect(zahl("12.5"), "c'est la valeur d'un <input type=number>").toBe(12.5);
  });
  it("un NOMBRE du magasin se relit tel quel", () => {
    expect(zahl(350)).toBe(350);
    expect(zahl(12.5)).toBe(12.5);
    expect(zahl(0.05)).toBe(0.05);
  });
  it("un entier reste un entier", () => {
    expect(zahl("350")).toBe(350);
    expect(zahl("0")).toBe(0);
  });
});

describe("S203-1/2 · le vide reste le vide", () => {
  it("rien ne vaut pas zero : un champ laisse vide rend null", () => {
    expect(zahl("")).toBeNull();
    expect(zahl("   ")).toBeNull();
  });
  it("et `null` rend NaN, comme avant — aucun appelant ne lui en passe", () => {
    // `String(null)` vaut « null », que `clean` ne vide pas : le compte est
    // donc NaN depuis toujours. Ce n'est pas le defaut mesure ici et les six
    // appelants lisent tous une valeur d'`<input>` (chaine, jamais null) :
    // on MESURE le comportement existant au lieu de le changer en passant.
    expect(Number.isNaN(zahl(null))).toBe(true);
  });
});
