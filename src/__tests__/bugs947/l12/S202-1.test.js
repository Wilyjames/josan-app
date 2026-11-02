// ============================================================
//  BUGS-947 / L12 · S202-1 (MEDIUM) — « UNE FORMATION DE GROUPE SE
//  COMPTAIT UNE FOIS PAR TETE ».
//
//  La pastille « N kommend » de l'onglet Schulungen sommait les LONGUEURS
//  de `kommendeSchulungen(vw.schulungen, m.id)` sur toute l'equipe. Or
//  cette lecture rend, pour un maId, la formation QUI LUI EST NOMMEE et
//  celle qui ne nomme personne (decision 19 : « alle » = tout le monde).
//
//  Une seule Gruppenschulung de maison affichait donc « 10 kommend »
//  devant dix salaries. Le chiffre est plausible, personne ne le
//  recompte, et il dit dix fois trop.
//
//  La reparation compte les FORMATIONS, pas les paires
//  (formation, salarie) — la regle de date et d'appartenance restant lue
//  chez elle, dans `logic.js`.
// ============================================================
import { describe, it, expect } from "vitest";
import { kommendeAnzahl } from "../../../modules/verwaltung/components/VerwaltungBereich.jsx";
import { kommendeSchulungen } from "../../../modules/verwaltung/logic.js";

const EQUIPE = Array.from({ length: 10 }, (_, i) => ({ id: "m" + (i + 1) }));
// `kommendeSchulungen` compare a AUJOURD'HUI : les dates sont donc loin devant.
const gruppe = { id: "g1", thema: "Erste Hilfe", mitarbeiterId: null,
  datum: "2099-03-10", bisDatum: "2099-03-10", von: "2099-03-10", bis: "2099-03-10" };
const persoenlich = (id, ma) => ({ id, thema: "SiGe", mitarbeiterId: ma,
  datum: "2099-04-10", bisDatum: "2099-04-10", von: "2099-04-10", bis: "2099-04-10" });
const vorbei = { id: "alt", thema: "Alt", mitarbeiterId: null,
  datum: "2020-01-10", bisDatum: "2020-01-10" };

describe("S202-1 · le compte des formations a venir", () => {
  it("UNE formation de groupe devant dix salaries vaut UN, pas dix", () => {
    expect(kommendeAnzahl([gruppe], EQUIPE)).toBe(1);
  });

  it("…et la somme naive, celle d'avant, en aurait trouve dix", () => {
    const naiv = EQUIPE.reduce((n, m) => n + kommendeSchulungen([gruppe], m.id).length, 0);
    expect(naiv, "c'est exactement le chiffre faux que l'ecran montrait").toBe(10);
  });

  it("une formation NOMMEE ne compte qu'une fois elle aussi", () => {
    expect(kommendeAnzahl([persoenlich("s1", "m3")], EQUIPE)).toBe(1);
  });

  it("une de groupe plus deux nommees font trois", () => {
    expect(kommendeAnzahl([gruppe, persoenlich("s1", "m3"), persoenlich("s2", "m7")], EQUIPE)).toBe(3);
  });

  it("ce qui est PASSE ne compte pas — la regle de date reste celle de logic.js", () => {
    expect(kommendeAnzahl([vorbei], EQUIPE)).toBe(0);
    expect(kommendeAnzahl([gruppe, vorbei], EQUIPE)).toBe(1);
  });

  it("une equipe vide ne compte rien, meme avec une formation de groupe", () => {
    expect(kommendeAnzahl([gruppe], [])).toBe(0);
    expect(kommendeAnzahl([gruppe], null)).toBe(0);
  });

  it("aucune formation : zero, sans exception", () => {
    expect(kommendeAnzahl([], EQUIPE)).toBe(0);
    expect(kommendeAnzahl(null, EQUIPE)).toBe(0);
  });
});
