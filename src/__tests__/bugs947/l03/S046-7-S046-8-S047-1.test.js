// BUGS-947 / L03 — S046-7, S046-8 et S047-1 : LE SOLL D UN GROUPE DE LIGNES.
//
// S046-7 : la quantite se lisait `Number(String(menge).replace(",", "."))`.
//   En allemand le point groupe les milliers par trois : « 1.000 » rendait 1
//   — mille metres de FA imprimes « 1 m » sur la checkliste — et « 1.000,5 »
//   rendait NaN, donc la ligne comptait comme SANS quantite.
// S046-8 : `ohneMenge` ne servait qu a choisir entre `null` et le texte. Des
//   que d AUTRES lignes du meme article portaient une quantite, le SOLL se
//   lisait complet et les lignes sans quantite ne se signalaient plus.
// S047-1 : les sommes s imprimaient telles quelles. 0,1 + 0,2 en flottant
//   vaut 0.30000000000000004, et c est ce que la fiche montrait.
import { describe, it, expect } from "vitest";
import { sollText } from "../../../lib/checkliste.js";

describe("S046-7 — le point des milliers est un millier, pas une decimale", () => {
  it("1.000 metres font mille metres, pas un metre", () => {
    expect(sollText([{ menge: "1.000", einheit: "m" }])).toBe("1000 m");
  });

  it("1.000,5 n est plus efface en silence", () => {
    expect(sollText([{ menge: "1.000,5", einheit: "m" }])).toBe("1000,5 m");
  });

  it("une vraie decimale a la virgule reste une decimale", () => {
    expect(sollText([{ menge: "8,5", einheit: "m" }])).toBe("8,5 m");
  });

  it("une decimale au point reste une decimale", () => {
    // « 8.5 » ne groupe pas des milliers (il faudrait trois chiffres apres le
    // point) : c est huit et demi.
    expect(sollText([{ menge: "8.5", einheit: "m" }])).toBe("8,5 m");
  });

  it("deux lignes de milliers s additionnent juste", () => {
    // 1.000 + 1.250,5 = 2250,5 — compte a la main.
    expect(sollText([{ menge: "1.000", einheit: "m" }, { menge: "1.250,5", einheit: "m" }]))
      .toBe("2250,5 m");
  });
});

describe("S046-8 — une ligne sans quantite ne disparait plus derriere les autres", () => {
  it("elle se compte dans le texte quand d autres lignes ont une quantite", () => {
    const t = sollText([
      { menge: "600", einheit: "m" },
      { menge: "", einheit: "m" },
      { menge: "", einheit: "m" },
    ]);
    expect(t).toBe("600 m + 2 ohne Menge (zu ergänzen)");
  });

  it("sans aucune quantite, le SOLL reste NULL — rien de prevu n est pas zero", () => {
    expect(sollText([{ menge: "", einheit: "m" }])).toBeNull();
    expect(sollText([])).toBeNull();
  });

  it("quand toutes les lignes ont leur quantite, rien ne s ajoute", () => {
    expect(sollText([{ menge: "600", einheit: "m" }, { menge: "6", einheit: "Stk" }]))
      .toBe("600 m · 6 Stk");
  });

  it("une quantite illisible compte comme sans quantite, pas comme zero", () => {
    expect(sollText([{ menge: "600", einheit: "m" }, { menge: "viele", einheit: "m" }]))
      .toBe("600 m + 1 ohne Menge (zu ergänzen)");
  });
});

describe("S047-1 — une somme s arrondit avant de s ecrire", () => {
  it("0,1 + 0,2 s imprime 0,3", () => {
    expect(sollText([{ menge: "0,1", einheit: "m" }, { menge: "0,2", einheit: "m" }]))
      .toBe("0,3 m");
  });

  it("trois tiers de metre ne font pas un nombre a dix-sept chiffres", () => {
    // 0,1 + 0,2 + 0,3 = 0,6 ; en flottant 0.6000000000000001.
    expect(sollText([{ menge: "0,1" }, { menge: "0,2" }, { menge: "0,3" }])).toBe("0,6");
  });

  it("un entier reste un entier, sans virgule", () => {
    expect(sollText([{ menge: "600", einheit: "m" }])).toBe("600 m");
  });
});
