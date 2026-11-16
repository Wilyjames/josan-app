// Tests de CARACTÉRISATION : comportement ACTUEL de src/lib/format.js.
import { describe, it, expect } from "vitest";
import {
  clean, isX, euro, parseHM, splitUhrzeit, fmtH, initials,
  normTel, formatTel, slug, fmtCountdown, emLow,
} from "../format.js";

describe("euro — format monétaire", () => {
  // 04.11.2026 · AUD-D17-301 — le format allemand groupe les milliers (« 42.930,00 € ») :
  // la garde reste « virgule décimale, deux décimales », et ajoute le point de milliers.
  it("virgule décimale, 2 décimales, point de milliers (de-DE)", () => {
    expect(euro(1234.5)).toBe("1.234,50 €");
  });
  it("null/undefined/0 → 0,00 €", () => {
    expect(euro(null)).toBe("0,00 €");
    expect(euro(undefined)).toBe("0,00 €");
    expect(euro(0)).toBe("0,00 €");
  });
  it("négatif conservé", () => {
    expect(euro(-3.1)).toBe("-3,10 €");
  });
});

describe("parseHM — heure → minutes", () => {
  it("accepte : et . comme séparateur", () => {
    expect(parseHM("7:30")).toBe(450);
    expect(parseHM("07.05")).toBe(425);
  });
  it("AUCUNE validation de bornes : 99:99 → 6039 (bizarrerie)", () => {
    expect(parseHM("99:99")).toBe(6039);
  });
  it("formats non reconnus → null", () => {
    expect(parseHM("7h30")).toBeNull();
    expect(parseHM("")).toBeNull();
  });
});

describe("splitUhrzeit — plage horaire", () => {
  it("tiret simple avec espaces", () => {
    expect(splitUhrzeit("07:00 - 15:30")).toEqual(["07:00", "15:30"]);
  });
  it("points convertis en deux-points", () => {
    expect(splitUhrzeit("7.00-15.00")).toEqual(["07:00", "15:00"]);   // F12e (11.11) : l'heure se complète à deux chiffres (durchfuehrung H2)
  });
  it("tiret demi-cadratin (–) accepté", () => {
    expect(splitUhrzeit("22:00 – 06:00")).toEqual(["22:00", "06:00"]);
  });
  it("texte libre → [null, null]", () => {
    expect(splitUhrzeit("frei")).toEqual([null, null]);
  });
});

describe("fmtH — minutes → H:MM", () => {
  it("450 → 7:30, 0 → 0:00", () => {
    expect(fmtH(450)).toBe("7:30");
    expect(fmtH(0)).toBe("0:00");
    expect(fmtH(null)).toBe("0:00");
  });
});

describe("clean / isX / initials / emLow", () => {
  it("clean compacte les espaces", () => {
    expect(clean("  a\t b\n c ")).toBe("a b c");
    expect(clean(null)).toBe("");
  });
  it("isX : liste fermée x/X/1/ja/JA/Ja/✓ — 'jA' ou 'yes' NON reconnus (bizarrerie)", () => {
    expect(isX("x")).toBe(true);
    expect(isX(" ✓ ")).toBe(true);
    expect(isX("Ja")).toBe(true);
    expect(isX("jA")).toBe(false);
    expect(isX("yes")).toBe(false);
  });
  it("initials : max 2 lettres, majuscules", () => {
    expect(initials("  max   mustermann ")).toBe("MM");
    expect(initials("Anna Maria Beck")).toBe("AM"); // le 3e mot est ignoré
  });
  it("emLow normalise l'e-mail", () => {
    expect(emLow(" Foo@Bar.DE ")).toBe("foo@bar.de");
  });
});

describe("normTel — normalisation E.164 sans +", () => {
  it("+49 avec séparateurs → 49…", () => {
    expect(normTel("+49 170 123-45.67")).toBe("491701234567");
  });
  it("0 initial → préfixe 49 (hypothèse Allemagne)", () => {
    expect(normTel("0170/1234567")).toBe("491701234567");
  });
  it("00 international : strip du 00 SANS ajout de pays (bizarrerie : 0033… → 33…)", () => {
    expect(normTel("0033612345678")).toBe("33612345678");
  });
  it("vide → vide", () => {
    expect(normTel("")).toBe("");
  });
  it("retire aussi les séparateurs non usuels sans garder de texte", () => {
    expect(normTel("Tel. +49 (170) 123 45 67")).toBe("491701234567");
  });
});

describe("formatTel — affichage lisible, stockage inchangé", () => {
  it("formate un portable allemand canonique", () => {
    expect(formatTel("491701234567")).toBe("+49 170 123 4567");
  });
  it("formate aussi les anciennes valeurs 0049", () => {
    expect(formatTel("0049 170 1234567")).toBe("+49 170 123 4567");
  });
  it("rend le vide vraiment vide", () => {
    expect(formatTel("")).toBe("");
  });
});

describe("slug", () => {
  it("umlauts décomposés, tout non-alphanum → tiret", () => {
    expect(slug("Bahnübergang Köln-Ehrenfeld!")).toBe("bahnubergang-koln-ehrenfeld");
  });
});

describe("fmtCountdown", () => {
  it("≥ 1 jour : 'in N Tag(en) [H Std]'", () => {
    expect(fmtCountdown((2 * 24 + 3) * 3600 * 1000)).toBe("in 2 Tagen 3 Std");
    expect(fmtCountdown(24 * 3600 * 1000)).toBe("in 1 Tag");
  });
  it("< 1 jour : heures + minutes", () => {
    expect(fmtCountdown(90 * 60 * 1000)).toBe("in 1 Std 30 Min");
    expect(fmtCountdown(45 * 60 * 1000)).toBe("in 45 Min");
  });
});
