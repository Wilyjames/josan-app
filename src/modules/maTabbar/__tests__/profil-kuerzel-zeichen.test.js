// ============================================================
//  11.11.2026 · AUDIT maTabbar — LES INITIALES DU BLOC PROFIL COUPAIENT UN CARACTÈRE EN DEUX.
//  profilKuerzel prenait `w[0]`, la première UNITÉ UTF-16 du mot : pour un nom qui commence par un caractère
//  hors du plan de base (emoji, lettre rare), c'est une demi-paire — le rond du profil montrait « � ».
//  Entrée « 😀 Kaya » → obtenu « \ud83dK » (demi-paire) → attendu « 😀K ». Tout le reste est inchangé.
//  Mutant tué : `w[0]` remis → ① rougit.
// ============================================================
import { describe, it, expect } from "vitest";
import { profilKuerzel } from "../maNavLogik.js";

const ganz = (s) => !/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/.test(s);

describe("profilKuerzel · un caractère entier par mot", () => {
  it("① un nom qui commence par un emoji ou une lettre hors du plan de base garde le caractère entier", () => {
    expect(profilKuerzel("😀 Kaya")).toBe("😀K");
    expect(ganz(profilKuerzel("😀 Kaya"))).toBe(true);
    expect(profilKuerzel("𝔄nna 𝔅erg")).toBe("𝔄𝔅");
    expect(ganz(profilKuerzel("🚂"))).toBe(true);
  });
  it("② les cas d'avant ne bougent pas", () => {
    expect(profilKuerzel("MA-13")).toBe("13");
    expect(profilKuerzel("MA-7")).toBe("7");
    expect(profilKuerzel("MA-104")).toBe("04");
    expect(profilKuerzel("Ayse Kaya")).toBe("AK");
    expect(profilKuerzel("  özlem   ünal  ")).toBe("ÖÜ");
    expect(profilKuerzel("Anna Lena Maria Berg")).toBe("AL");
    expect(profilKuerzel("Cher")).toBe("C");
    expect(profilKuerzel("")).toBe("?");
    expect(profilKuerzel("   ")).toBe("?");
    expect(profilKuerzel(null)).toBe("?");
    expect(profilKuerzel(undefined)).toBe("?");
  });
});
