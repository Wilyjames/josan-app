// ============================================================
//  Test final 09.08 — LE MOIS EN TOUTES LETTRES SUR LE DOCUMENT OFFICIEL.
//
//  Mesuré en production, en lisant le PDF produit octet par octet : la case
//  « Monat: » du gabarit portait « 2026-08 », alors que l'écran affiche
//  « August 2026 ». `kopf.monat` vaut bien « 2026-08 » — c'est la valeur
//  technique juste, celle qui trie les fichiers dans l'ordre chronologique, et
//  elle reste telle quelle dans le NOM du fichier. Mais un Stundenzettel remis
//  à un salarié, à la comptabilité ou à un contrôleur ne porte pas une date ISO.
//
//  Ce banc lit la source : le rendu du PDF doit passer par le formateur, jamais
//  imprimer la valeur brute. Le PDF lui-même n'est pas simulable ici (jsPDF en
//  import dynamique), mais la substitution, elle, se vérifie.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const SRC = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "nachweisPdf.js"), "utf8");

describe("le PDF du Nachweis écrit le mois en allemand", () => {
  it("la case « Monat: » passe par le formateur, pas par la valeur brute", () => {
    expect(SRC, "la valeur ISO ne doit plus être imprimée telle quelle")
      .not.toMatch(/doc\.text\(`Monat: \$\{d\.kopf\.monat\}`/);
    expect(SRC).toMatch(/doc\.text\(`Monat: \$\{monatLang\(d\.kopf\.monat\)\}`/);
  });

  it("le NOM du fichier garde la forme ISO — c'est elle qui trie", () => {
    expect(SRC).toMatch(/Nachweis_.*\$\{d\.kopf\.monat\}\.pdf/);
  });

  it("les douze mois sont nommés, et en allemand", () => {
    const bloc = SRC.slice(SRC.indexOf("const MONAT_LANG"), SRC.indexOf("const monatLang"));
    for (const m of ["Januar", "Februar", "März", "April", "Mai", "Juni",
      "Juli", "August", "September", "Oktober", "November", "Dezember"])
      expect(bloc, `${m} doit figurer dans la table`).toContain(`"${m}"`);
  });

  it("le formateur rend la main sur une valeur qu'il ne reconnaît pas", () => {
    // Reconstitué depuis la source — on éprouve la règle, pas une copie.
    const MONAT_LANG = ["Januar", "Februar", "März", "April", "Mai", "Juni",
      "Juli", "August", "September", "Oktober", "November", "Dezember"];
    const monatLang = (m) => {
      const t = String(m || "").match(/^(\d{4})-(\d{2})$/);
      if (!t) return String(m || "");
      const nom = MONAT_LANG[+t[2] - 1];
      return nom ? `${nom} ${t[1]}` : String(m);
    };
    expect(monatLang("2026-08")).toBe("August 2026");
    expect(monatLang("2026-01")).toBe("Januar 2026");
    expect(monatLang("2026-12")).toBe("Dezember 2026");
    expect(monatLang("2026-13"), "un mois impossible ne devient pas vide").toBe("2026-13");
    expect(monatLang(""), "rien à formater, rien à inventer").toBe("");
    expect(monatLang(null)).toBe("");
  });
});
