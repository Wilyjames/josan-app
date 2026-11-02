// ============================================================
//  BUGS-947 · L04 · S068-4 (MEDIUM) — UN BLANC DE TETE MANGEAIT LE « + ».
//
//  `telHref` (src/lib/kontakt.js) garde le plus international par
//  `.replace(/(?!^)\+/g, "")` : « tout plus qui n'est PAS au premier
//  caractere s'en va ». Un numero recopie d'un courriel ou d'un tableau arrive
//  tres souvent precede d'un blanc — « +49 171 123 » devient alors
//  « tel:49171123 », que le telephone compose comme un numero LOCAL.
//
//  Aucune erreur, aucune trace : l'appel part simplement ailleurs.
// ============================================================
import { describe, it, expect } from "vitest";
import { telHref } from "../../../lib/kontakt.js";

describe("S068-4 · le plus survit a un blanc de tete", () => {
  it("① « ␣+49 171 123 » garde son plus", () => {
    expect(telHref(" +49 171 123")).toBe("tel:+49171123");
  });

  it("② et rend EXACTEMENT ce que rend la meme valeur sans blanc", () => {
    for (const t of ["+49 171 123", "+491711234567", "+33 6 12 34 56 78"]) {
      expect(telHref(" " + t)).toBe(telHref(t));
      expect(telHref("\t" + t + " ")).toBe(telHref(t));
      expect(telHref("\n" + t)).toBe(telHref(t));
    }
  });

  it("③ un plus au MILIEU s'en va toujours — la garde n'est pas affaiblie", () => {
    expect(telHref("+49 171+123")).toBe("tel:+49171123");
    expect(telHref(" +49 171+123")).toBe("tel:+49171123");
  });

  it("④ CE QUI NE CHANGE PAS : le national, le vide, le texte", () => {
    expect(telHref("0171 1234567")).toBe("tel:01711234567");
    expect(telHref("")).toBe("");
    expect(telHref(null)).toBe("");
    expect(telHref(undefined)).toBe("");
    expect(telHref("   ")).toBe("");
    expect(telHref("kein Telefon")).toBe("");
  });
});
