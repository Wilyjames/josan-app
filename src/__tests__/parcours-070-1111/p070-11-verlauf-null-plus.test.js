// P070-11 — repris par rev-verlauf, vert (était ROUGE VOULU) : le Verlauf filtré sans résultat affiche « 0+ Einträge » — à verdir par la correction dans src/modules/verlauf/zaehler.js:59-63 (eintraegeAnzeige)
// ============================================================
//  PARCOURS 070 (Geschäftsführung · Verlauf), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR : Verlauf, recherche « 5,5 » / « 😀 » / filtre
//  personne « admin » → « 0+ Einträge ». Le « + » (décision 42) dit « il y en
//  a davantage derrière » ; derrière ZÉRO résultat, il se lit « zéro ou
//  plus » : ni un nombre, ni une phrase. Ce que la décision veut dire ici,
//  c'est « rien dans la fenêtre vive ; l'archive n'est pas cherchée ».
//  Recommandation la plus prudente : garder « 500+ » / « 8+ », et pour zéro
//  écrire « 0 · Archiv nicht durchsucht » (le chiffre est vrai, la réserve
//  est dite en mots).
// ============================================================
import { describe, it, expect } from "vitest";
import { eintraegeAnzeige } from "../../modules/verlauf/zaehler.js";

describe("P070-11 · zéro résultat ne s'écrit pas « 0+ »", () => {
  it("fenêtre pleine, zéro trouvé : pas « 0+ », la réserve en mots", () => {
    const t = eintraegeAnzeige(0, true);
    expect(t).not.toBe("0+");
    expect(t).toMatch(/^0\b/);
    expect(t).toMatch(/Archiv/);
  });
  it("décision 42 inchangée : 500+ et 8+", () => {
    expect(eintraegeAnzeige(500, true)).toBe("500+");
    expect(eintraegeAnzeige(8, true)).toBe("8+");
    expect(eintraegeAnzeige(0, false)).toBe("0");
  });
});

import { eintraegeZahl, nullVermerk } from "../../modules/verlauf/zaehler.js";
describe("P070-11 · rev-verlauf : l'écran pose « 0 Einträge · Archiv nicht durchsucht », jamais « 0 · … Einträge »", () => {
  it("le chiffre seul et la réserve à part", () => {
    expect(eintraegeZahl(0, true)).toBe("0");
    expect(nullVermerk(0, true)).toBe("Archiv nicht durchsucht");
    expect(eintraegeZahl(8, true)).toBe("8+");
    expect(nullVermerk(8, true)).toBe("");
    expect(nullVermerk(0, false)).toBe("");
  });
});
