// ============================================================
//  15.08 · DÉFAUT n°164 — L'ANNÉE ÉTAIT COLLÉE AU JOUR.
//
//  TEST 7, mesuré en jouant les dates : l'en-tête de la mosaïque affichait
//
//      de  « Montag 10.08 – Sonntag 16.082026 »
//      fr  « Lundi 10/08 – Dimanche 16/082026 »
//
//  dans les SIX langues. Le code faisait `${fmt(sun)}${sun.getFullYear()}` :
//  une date déjà localisée, puis l'année recollée à la main, sans séparateur.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : le séparateur
//  d'une date n'est pas une constante, il appartient à la LOCALE — qui le
//  connaît et qu'on ne consultait pas pour ce morceau-là. On lui redemande
//  donc la date complète d'un seul geste, au lieu d'en assembler les
//  moitiés. (Même famille que le n°163 : composer soi-même ce qu'une
//  fonction sait composer.)
//
//  RÉFÉRENCE : `Intl` / `toLocaleDateString` — la vérité des formats de date
//  n'est pas dans notre code, elle est dans la locale.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const LOCALES = { de: "de-DE", fr: "fr-FR", en: "en-GB", tr: "tr-TR", pl: "pl-PL", ro: "ro-RO" };
const SONNTAG = new Date(2026, 7, 16);   // dimanche 16.08.2026
const fmtJahr = (dt, loc) => dt.toLocaleDateString(loc,
  { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\.$/, "");
const alt = (dt, loc) =>
  dt.toLocaleDateString(loc, { day: "2-digit", month: "2-digit" }).replace(/\.$/, "") + dt.getFullYear();

describe("n°164 · UNIT — la locale sait où va le séparateur, pas nous", () => {
  it("① le défaut d'origine, rejoué dans les six langues : deux chiffres soudés", () => {
    for (const [lang, loc] of Object.entries(LOCALES)) {
      const faux = alt(SONNTAG, loc);
      // « 16.082026 » / « 16/082026 » : un groupe de six chiffres apparaît
      expect(faux, `${lang} ne reproduit pas le défaut`).toMatch(/\d{6}/);
    }
  });

  it("② la date complète, elle, sépare toujours — aucune langue exceptée", () => {
    for (const [lang, loc] of Object.entries(LOCALES)) {
      const gut = fmtJahr(SONNTAG, loc);
      expect(gut, `${lang} : « ${gut} » garde des chiffres soudés`).not.toMatch(/\d{5}/);
      expect(gut, `${lang} : l'année manque`).toContain("2026");
      expect(gut, `${lang} : le jour manque`).toMatch(/16/);
    }
  });

  it("③ et chaque langue garde SON séparateur — on n'en impose aucun", () => {
    expect(fmtJahr(SONNTAG, LOCALES.de)).toBe("16.08.2026");
    expect(fmtJahr(SONNTAG, LOCALES.fr)).toBe("16/08/2026");
    expect(fmtJahr(SONNTAG, LOCALES.en)).toBe("16/08/2026");
  });

  it("④ une date absente ne fabrique pas de texte", () => {
    const sicher = (dt, loc) => (dt ? fmtJahr(dt, loc) : "");
    expect(sicher(null, LOCALES.de)).toBe("");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le vrai App.jsx, commentaires retirés.
// ------------------------------------------------------------
const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n°164 · KETTE — l'en-tête du plan demande la date entière", () => {
  it("⑤ l'écran appelle un formateur qui INCLUT l'année", () => {
    expect(APP).toMatch(/const fmtJahr=\(dt\)=>dt\?dt\.toLocaleDateString\(activeLocale\(\)/);
    expect(APP).toMatch(/year:"numeric"/);
    expect(APP).toMatch(/\$\{fmtJahr\(sun\)\}/);
  });

  it("⑥ et plus personne ne recolle une année à la main dans une date affichée", () => {
    // le motif exact du défaut : une interpolation suivie de getFullYear()
    const geklebt = [...APP.matchAll(/\}\$\{[^}]*getFullYear\(\)/g)].map((m) => m[0]);
    expect(geklebt, `année recollée : ${geklebt.join(" · ")}`).toEqual([]);
  });

  it("⑦ le formateur court reste, pour les dates SANS année (10.08 – 16.08.2026)", () => {
    // la première date de la plage n'a pas besoin de l'année : elle est dans
    // la seconde. Le banc garde donc les DEUX formateurs, pas un seul.
    expect(APP).toMatch(/const fmt=\(dt\)=>dt\?dt\.toLocaleDateString\(activeLocale\(\)/);
    expect(APP).toMatch(/\$\{fmt\(mon\)\}/);
  });
});
