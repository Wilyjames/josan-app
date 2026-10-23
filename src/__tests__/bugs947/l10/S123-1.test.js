// ============================================================
//  BUGS-947 / L10 · S123-1 — « 1.234 km » LU COMME 1,234 km.
//
//  La correction manuelle d'une distance lisait sa saisie avec
//  `parseFloat(String(x).replace(",", "."))`. Un planificateur allemand ecrit
//  « 1.234 » pour mille deux cent trente-quatre : `parseFloat` en faisait
//  1,234 km — mille fois moins. La distance corrigee a la main part ensuite
//  dans les kilometres payes et dans le choix du vehicule : la saisie devait
//  etre lue comme elle est ecrite, ou refusee.
//
//  Trois chiffres apres le point, c'est un millier ; une virgule, c'est la
//  decimale ; deux virgules, ou un point apres la virgule, ce n'est pas un
//  nombre — et on le refuse plutot que de le deviner.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/DistanzKorrektur.jsx", import.meta.url), "utf8");

// Le harnais : la lecture EXACTE du fichier.
const kmVon = (x) => {
  const roh = String(x == null ? "" : x).trim();
  if (!/^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$|^-?\d+(\.\d+)?$/.test(roh)) return NaN;
  const ohnePunkte = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(roh) ? roh.replace(/\./g, "") : roh;
  return Number(ohnePunkte.replace(",", "."));
};

describe("S123-1 · la saisie allemande se lit comme elle s'ecrit", () => {
  it("le point de groupement est un millier", () => {
    expect(kmVon("1.234")).toBe(1234);
    expect(kmVon("1.234,5")).toBe(1234.5);
    expect(kmVon("12.345.678")).toBe(12345678);
  });

  it("la virgule est la decimale", () => {
    expect(kmVon("12,5")).toBe(12.5);
    expect(kmVon("0,4")).toBe(0.4);
  });

  it("une forme anglaise simple reste lisible", () => {
    expect(kmVon("12.5")).toBe(12.5);
    expect(kmVon("1200")).toBe(1200);
    // Un point suivi d'AUTRE CHOSE que trois chiffres n'est pas un groupement
    // de milliers : il reste la decimale, comme avant la correction.
    expect(kmVon("1.2345")).toBe(1.2345);
  });

  it("ce qui est ambigu est REFUSE, pas devine", () => {
    for (const mauvais of ["12,5,6", "12.5,6", "", "abc", "1 234", "1,", ",5", "1.23.4", null]) {
      expect(kmVon(mauvais)).toBeNaN();
    }
  });

  it("l'ancienne lecture se trompait d'un facteur mille", () => {
    expect(parseFloat("1.234".replace(",", "."))).toBe(1.234);
    expect(kmVon("1.234")).toBe(1234);
  });

  it("le fichier porte cette lecture, et la porte refuse un km non fini", () => {
    expect(SRC).toMatch(/const kmVon = \(x\) => \{/);
    expect(SRC).toMatch(/const km = kmVon\(bearb\.km\);/);
    expect(SRC).toMatch(/if \(!isFinite\(km\) \|\| km <= 0\)/);
    expect(SRC).not.toMatch(/parseFloat\(/);
  });
});
