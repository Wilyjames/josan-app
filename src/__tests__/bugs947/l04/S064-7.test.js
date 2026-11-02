// ============================================================
//  BUGS-947 · L04 · S064-7 (MEDIUM) — LE ZERO INTERURBAIN CASSAIT L'APPEL.
//
//  `normTel` (src/lib/format.js) retire tout ce qui n'est pas un chiffre, puis
//  rattrape « 00… » et « 0… ». La forme que les cartes de visite et les
//  signatures de courriel ecrivent — « +49 (0)170 1234567 » — perd ses
//  parentheses au nettoyage et laisse « 490170 1234567 » : le zero
//  interurbain reste COLLE a l'indicatif pays.
//
//  Le numero ne joint plus personne, et rien ne le dit : `normTel` est
//  l'autorite des liens tel: et WhatsApp (n°167), donc le lien part, la page
//  s'ouvre, et l'app annonce « Erinnerung gesendet ».
//
//  Un numero national allemand ne commence JAMAIS par zero : « 490… » est
//  toujours un zero interurbain survivant.
// ============================================================
import { describe, it, expect } from "vitest";
import { normTel, formatTel, waLink } from "../../../lib/format.js";
import { telHref, waHref } from "../../../lib/kontakt.js";

describe("S064-7 · le zero interurbain ne survit plus a l'indicatif", () => {
  it("① la forme « +49 (0)170 … » rend le meme numero que sa jumelle sans zero", () => {
    expect(normTel("+49 (0)170 1234567")).toBe("491701234567");
    expect(normTel("+49 (0)170 1234567")).toBe(normTel("+49 170 1234567"));
  });

  it("② et « 0049 (0)170 … » aussi, la vieille forme du repertoire", () => {
    expect(normTel("0049 (0)170 1234567")).toBe("491701234567");
  });

  it("③ plusieurs zeros ne laissent pas de reste", () => {
    expect(normTel("+49 (00)170 1234567")).toBe("491701234567");
  });

  it("④ le lien WhatsApp et le lien tel: joignent donc le bon numero", () => {
    expect(waHref("+49 (0)170 1234567")).toBe(waLink("491701234567", ""));
    expect(waHref("+49 (0)170 1234567")).not.toContain("4901701234567");
    expect(telHref(normTel("+49 (0)170 1234567"))).toBe("tel:491701234567");
  });

  it("⑤ et l'ecran l'affiche en clair, sans zero parasite", () => {
    expect(formatTel("+49 (0)170 1234567")).toBe("+49 170 123 4567");
  });

  it("⑥ CE QUI NE CHANGE PAS : les quatre formes que le banc de caracterisation fige", () => {
    expect(normTel("+49 170 123-45.67")).toBe("491701234567");
    expect(normTel("0170/1234567")).toBe("491701234567");
    expect(normTel("0033612345678")).toBe("33612345678");
    expect(normTel("Tel. +49 (170) 123 45 67")).toBe("491701234567");
    expect(normTel("")).toBe("");
    // `normTel` reste idempotent (n°167) : le normaliser deux fois ne change rien.
    expect(normTel(normTel("+49 (0)170 1234567"))).toBe("491701234567");
  });
});
