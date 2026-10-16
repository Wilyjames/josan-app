//  S036-5 (LOW) — un nom ecrit avec un « ß » se lisait comme une faute de
//  frappe.
//
//  `nameAus` rend, avec le nom de la maison, LE MORCEAU DE TEXTE qui l'a
//  donne — et `sicher` tombe quand les deux diffèrent, puisque c'est la trace
//  d'un nom reconnu a une lettre pres. Mais pour un nom d'un seul mot, le
//  morceau rendu etait le jeton COUPE : « Groß » devenait « gross » (le « ß »
//  est ramene a « ss » avant la coupure), et « Hanau- » devenait « hanau ».
//  Les deux ne se ressemblaient plus, donc la lecture se declarait incertaine
//  alors qu'elle etait exacte. La branche a plusieurs mots, elle, rendait deja
//  le nom tel quel.
import { describe, it, expect } from "vitest";
import { lesen } from "../../../lib/assistent/grammatik.js";

const lis = (satz, baustellen) => lesen(satz, { woerter: { baustellen } });

describe("S036-5 — un nom reconnu exactement est une lecture SURE", () => {
  it("« Groß » se lit sur, et le texte rendu est le nom de la maison", () => {
    const l = lis("Wer arbeitet in Gross morgen", ["Groß"]);
    expect(l.ort).toBe("Groß");
    expect(l.verstanden.find((x) => x.feld === "ort").text).toBe("Groß");
    expect(l.sicher).toBe(true);
  });

  it("« Hanau- » aussi", () => {
    const l = lis("Wer arbeitet in Hanau morgen", ["Hanau-"]);
    expect(l.ort).toBe("Hanau-");
    expect(l.sicher).toBe(true);
  });

  it("« Hanau » n'a jamais cesse d'etre sur", () => {
    expect(lis("Wer arbeitet in Hanau morgen", ["Hanau"]).sicher).toBe(true);
  });

  it("mais une VRAIE faute de frappe fait toujours tomber la certitude", () => {
    const l = lis("Wer arbeitet in Hanua morgen", ["Hanau"]);
    expect(l.ort).toBe("Hanau");
    expect(l.verstanden.find((x) => x.feld === "ort").text).toBe("hanua");
    expect(l.sicher).toBe(false);
  });
});
