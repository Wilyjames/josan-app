// ============================================================
//  l-f12 (11.11.2026) — CE QUE a/mod-lib-1111 ET a/rev-lib-1111 AVAIENT CORRIGÉ
//  DANS `lib/format.js` SANS QUE CELA PARTE DANS UN TRAIN. Rejoué ici, part
//  `format.js` seulement (les autres fichiers de ces bancs ont leur
//  propriétaire) :
//   · F12e (durchfuehrung H2, e0148ce982) — `splitUhrzeit("7:00-15:00")` rend
//     « 07:00 » : champ type=time, comparaisons de texte ;
//   · P091-4 part lib (f16130df5) — `uhrzeitGueltig`, UN juge de la plage ;
//   · G2 (bced4c0ab) — `euro()` arrondit comme `rund2` (règle tranchée par
//     le propriétaire, BLANC-O4-PAIE-04 : le demi vers le haut) ; affichage seulement ;
//   · G3/G4 — `zahlAusDe` ne devine plus « 1,234.56 » ni « 0.500 » ;
//   · K1 (0e5d89256, ade6744356) — initiales d'un nom à émoji ;
//   · K2 — jamais « -0,0 h ».
// ============================================================
import { describe, it, expect } from "vitest";
import * as F from "../../format.js";
const { splitUhrzeit, parseHM, euro, zahlAusDe, initials, stunden } = F;

describe("F12e · splitUhrzeit complète l'heure à deux chiffres", () => {
  it("heure à un chiffre", () => {
    expect(splitUhrzeit("7:00-15:00")).toEqual(["07:00", "15:00"]);
    expect(splitUhrzeit("6.30 – 9.15")).toEqual(["06:30", "09:15"]);
  });
  it("les formes déjà justes ne changent pas, l'illisible reste [null, null]", () => {
    expect(splitUhrzeit("22:00-06:00")).toEqual(["22:00", "06:00"]);
    expect(splitUhrzeit("ab 9")).toEqual([null, null]);
    expect(splitUhrzeit("")).toEqual([null, null]);
  });
  it("une comparaison de texte suit l'ordre des heures, les minutes ne bougent pas", () => {
    const [v, b] = splitUhrzeit("7:00-15:00");
    expect(v < b).toBe(true);
    expect(parseHM(v)).toBe(420);
    expect(parseHM(b)).toBe(900);
  });
});

describe("P091-4 (part lib) · uhrzeitGueltig — une vraie plage", () => {
  it("heures ≤ 24:00, minutes ≤ 59, durée non nulle", () => {
    const g = F.uhrzeitGueltig;
    expect(typeof g).toBe("function");
    expect(g("07:00-15:00")).toBe(true);
    expect(g("7:00-15:00")).toBe(true);
    expect(g("22:00-06:00")).toBe(true);
    expect(g("00:00-24:00")).toBe(true);
    expect(g("25:00-99:00")).toBe(false);
    expect(g("07:60-15:00")).toBe(false);
    expect(g("07:00-07:00")).toBe(false);
    expect(g("24:00-00:00")).toBe(false);
    expect(g("")).toBe(false);
    expect(g("ab 9")).toBe(false);
  });
});

describe("G2 · euro() — le même centime que rund2, jamais « -0,00 € » ni « NaN € »", () => {
  it("77,165 → « 77,17 € »", () => {
    expect(euro(330 / 60 * 14.03)).toBe("77,17 €");
    expect(euro(1.005)).toBe("1,01 €");
  });
  it("un zéro négatif s'écrit « 0,00 € »", () => {
    expect(euro(-0.004)).toBe("0,00 €");
    expect(euro(0.3 - (0.1 + 0.2))).toBe("0,00 €");
  });
  it("l'illisible s'écrit « 0,00 € »", () => {
    for (const x of ["abc", {}, undefined, null, "", NaN]) expect(euro(x)).toBe("0,00 €");
  });
  it("le reste ne bouge pas", () => {
    expect(euro(42930)).toBe("42.930,00 €");
    expect(euro(-1234567.891)).toBe("-1.234.567,89 €");
    expect(euro("12.5")).toBe("12,50 €");
    expect(euro(0)).toBe("0,00 €");
    expect(euro(999.994)).toBe("999,99 €");
    expect(euro(-0.5)).toBe("-0,50 €");
  });
});

describe("G3/G4 · zahlAusDe — jamais un nombre deviné", () => {
  it("le format anglais avec virgule de milliers → null", () => {
    expect(zahlAusDe("1,234.56")).toBe(null);
    expect(zahlAusDe("1.2.3,4")).toBe(null);
  });
  it("« 0.500 » reste un demi, « 0.125 » un huitième", () => {
    expect(zahlAusDe("0.500")).toBe(0.5);
    expect(zahlAusDe("0.125")).toBe(0.125);
    expect(zahlAusDe("-0.250")).toBe(-0.25);
  });
  it("les formes de la maison ne bougent pas", () => {
    expect(zahlAusDe("1.234,56")).toBe(1234.56);
    expect(zahlAusDe("1.234.567,8")).toBe(1234567.8);
    expect(zahlAusDe("1.150")).toBe(1150);
    expect(zahlAusDe("1.234.567")).toBe(1234567);
    expect(zahlAusDe("1150.50")).toBe(1150.5);
    expect(zahlAusDe("5,5")).toBe(5.5);
    expect(zahlAusDe(",5")).toBe(0.5);
    expect(zahlAusDe("− 12,30 €")).toBe(-12.3);
    expect(zahlAusDe("1234,5")).toBe(1234.5);
    expect(zahlAusDe("")).toBe(null);
    expect(zahlAusDe("abc")).toBe(null);
  });
});

describe("K1 · initials — un émoji reste entier", () => {
  it("émoji en tête de mot", () => {
    expect(initials("🚧 Baustelle")).toBe("🚧B");
    expect(initials("😀")).toBe("😀");
    expect(initials("🚧 Baustelle")).not.toContain("�");
    expect([...initials("🚧 🚜 Depot")].length).toBe(2);
  });
  it("le cas ordinaire ne bouge pas", () => {
    expect(initials("Max Muster")).toBe("MM");
    expect(initials("max")).toBe("M");
    expect(initials("A B C")).toBe("AB");
    expect(initials("")).toBe("");
  });
});

describe("K2 · stunden — jamais « -0,0 h »", () => {
  it("un presque-zéro négatif s'écrit « 0,0 h », le reste garde son signe", () => {
    expect(stunden(-0.04)).toBe("0,0 h");
    expect(stunden(-0)).toBe("0,0 h");
    expect(stunden(-12.5)).toBe("-12,5 h");
    expect(stunden(8)).toBe("8,0 h");
    expect(stunden(null)).toBe("0,0 h");
  });
});
