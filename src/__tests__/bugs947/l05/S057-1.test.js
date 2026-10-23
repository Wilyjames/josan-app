//  S057-1 (MEDIUM) — « 1.234,50 € » n'etait pas un montant.
//
//  Le motif n'acceptait que `\d{1,6}` sans separateur : un montant allemand
//  avec son point de milliers n'etait pas reconnu, et le mot partait en
//  recherche de TEXTE LIBRE. L'humain qui cherchait une facture par sa somme
//  recevait donc les pieces dont le texte extrait contenait ces caracteres —
//  ou rien du tout, sans qu'un mot lui dise que sa somme n'avait pas ete
//  comprise (`stand` ne nommait pas la famille « betrag »).
import { describe, it, expect } from "vitest";
import { sucheVerstehen, dokumenteSuchen, SUCH_ART } from "../../../lib/dokument/suche.js";

//  La somme vit dans l identite economique de l entree (`anzeige`), la ou
//  `trifft` la lit.
const eintrag = (wurzel, betragCt) => ({
  wurzel, name: `${wurzel}.pdf`, kategorie: "rechnung", dateien: [], zeiger: [],
  anzeige: { betragCt },
});

const arten = (q) => sucheVerstehen(q).map((t) => t.art);
const werte = (q) => sucheVerstehen(q).map((t) => t.wert);
const such = (q, liste) => dokumenteSuchen(liste, q).treffer.map((t) => t.eintrag.wurzel);

describe("S057-1 — un montant a point de milliers se lit comme un montant", () => {
  it("« 1.234,50 € » est reconnu, et vaut 123450 centimes", () => {
    expect(arten("1.234,50 €")).toEqual([SUCH_ART.BETRAG]);
    expect(werte("1.234,50 €")).toEqual([123450]);
  });

  it("sans le signe, la virgule suffit", () => {
    expect(arten("1.234,50")).toEqual([SUCH_ART.BETRAG]);
    expect(werte("1.234,50")).toEqual([123450]);
  });

  it("plusieurs groupes de milliers aussi", () => {
    expect(werte("1.234.567,89 €")).toEqual([123456789]);
  });

  it("et la piece se retrouve par sa somme", () => {
    const e = eintrag("re:1234", 123450);
    expect(such("1.234,50 €", [e])).toEqual(["re:1234"]);
    expect(such("1.234,51 €", [e]), "un centime d'ecart n'est pas la meme somme").toEqual([]);
  });

  it("un montant simple n'a pas change de lecture", () => {
    expect(werte("61,20 €")).toEqual([6120]);
    expect(werte("61,20")).toEqual([6120]);
    expect(werte("900 €")).toEqual([90000]);
  });

  it("« 01.10 » reste un jour, pas un montant : sans signe, la virgule est exigee", () => {
    expect(arten("01.10")).toEqual([SUCH_ART.TEXT]);
  });
});
