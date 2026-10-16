// ============================================================
//  BUGS-947 · L02 · S007-5 et S007-6 (LOW, UN SEUL DÉFAUT)
//  UNE ANNÉE À DEUX CHIFFRES DEVENAIT 19xx, ET LE CALQUE CACHAIT LA FAUTE.
//
//  LE FAIT, MESURÉ EN NODE. `new Date(y, m, d)` traite une année de 0 à 99
//  comme 1900 + y : `new Date(26, 8, 4).getFullYear()` rend 1926. `ausIso`
//  construisait la date ainsi, et ne contrôlait que le MOIS :
//
//      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
//      return isNaN(d) || d.getMonth() !== Number(m[2]) - 1 ? null : d;
//
//  Un « 0026-09-04 » rangé — la frappe ISO sur un clavier allemand produit ce
//  genre de valeur, c'est la même famille que le « 61005-02-20 » du S23 —
//  passait donc le contrôle (8 === 8) et le calque peignait « 04.09.1926 ».
//  L'œil lisait une date PLAUSIBLE à la place d'une valeur fausse, et
//  personne ne la corrigeait.
//
//  S007-5 et S007-6 décrivent le MÊME défaut. S007-5 proposait deux
//  corrections (`setFullYear`, ou refuser sous 1000) ; S007-6 tranchait pour
//  la seconde. C'est celle-ci qui est posée : une année sous 1000 n'est pas
//  une date de chantier, c'est une faute de frappe, et la montrer comme 1926
//  serait inventer ce que la personne a voulu écrire. La forme rejoint celle
//  de l'année à cinq chiffres, déjà refusée : le calque retombe sur son
//  invitation, et c'est la porte des absences qui nomme la valeur brute.
//
//  COMMENT CE BANC MESURE. `ausIso` n'est pas exportée — À DESSEIN, pour
//  garder le rechargement à chaud (c'est écrit en tête du fichier). Le banc
//  la juge donc PAR LE RENDU, « comme l'œil la voit », exactement comme le
//  fait `agenten-datumfeld.test.jsx`.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DatumFeld from "../../../components/DatumFeld.jsx";

const rendre = (props) => renderToStaticMarkup(createElement(DatumFeld, { onChange: () => {}, ...props }));
/** Ce que le calque écrit, lu à travers le rendu. */
const anzeige = (value) => {
  const m = /<span class="datum-anzeige" aria-hidden="true">([^<]*)</.exec(rendre({ value }));
  return m ? m[1] : null;
};
const INVITATION = "Datum wählen";

describe("① TÉMOIN — le calcul de JavaScript, mesuré, est bien celui du défaut", () => {
  it("`new Date(26, 8, 4)` rend l'année 1926 — c'est la cause, pas une supposition", () => {
    expect(new Date(26, 8, 4).getFullYear()).toBe(1926);
    expect(new Date(99, 0, 1).getFullYear()).toBe(1999);
    expect(new Date(0, 0, 1).getFullYear()).toBe(1900);
    // Et le contrôle du mois, seul garde d'avant, ne voit rien à redire.
    expect(new Date(26, 8, 4).getMonth()).toBe(8);
  });
});

describe("② ⭐ une année sous 1000 ne se montre plus comme une date plausible", () => {
  for (const [iso, annee] of [["0026-09-04", 1926], ["0099-12-31", 1999], ["0000-01-01", 1900]]) {
    it(`« ${iso} » ne s'affiche plus comme un ${annee}`, () => {
      const vu = anzeige(iso);
      expect(vu, "l'année fabriquée ne doit apparaître nulle part").not.toContain(String(annee));
      expect(vu, "la valeur est illisible : le calque le dit").toContain(INVITATION);
    });
  }

  it("les trois chiffres aussi — la limite est 1000, pas 100", () => {
    expect(anzeige("0999-06-15")).toContain(INVITATION);
  });

  it("le champ n'est PAS marqué vide : il porte une valeur, elle est juste illisible", () => {
    // Nuance qui compte, et qu'un premier jet de ce banc avait prise à
    // l'envers : `leer` suit la PROP `value`, pas le verdict du calque. Une
    // valeur refusée reste une valeur — le dépôt la nomme ailleurs
    // (abwesenheit/logic.js), et le champ natif la garde. Seul le calque dit
    // qu'il ne sait pas la lire. Marquer `leer` ici effacerait la trace de ce
    // que la personne a tapé.
    const html = rendre({ value: "0026-09-04" });
    expect(html).not.toMatch(/class="[^"]*\bleer\b/);
    expect(html, "le calque, lui, avoue").toContain(INVITATION);
    expect(html, "et l'infobulle suit le calque").toContain('title="Datum wählen"');
  });
});

describe("③ ce que la réparation ne devait PAS abîmer", () => {
  it("⭐ une vraie date se lit toujours, et au bon jour", () => {
    const vu = anzeige("2026-09-04");
    expect(vu).toContain("2026");
    expect(vu, "le 04, pas le 03 : la lecture reste locale (pas minuit UTC)").toContain("04");
    expect(vu).not.toContain(INVITATION);
  });

  it("1000 passe — c'est la première année acceptée", () => {
    expect(anzeige("1000-01-01")).toContain("1000");
  });

  it("les années réelles du métier passent toutes", () => {
    for (const iso of ["1999-12-31", "2024-02-29", "2026-07-13", "2100-01-01"])
      expect(anzeige(iso), iso).not.toContain(INVITATION);
  });

  it("un mois impossible reste refusé — l'ancien garde tient", () => {
    expect(anzeige("2026-13-01")).toContain(INVITATION);
    expect(anzeige("2026-02-30"), "le 30 février glisse en mars : refusé").toContain(INVITATION);
  });

  it("une forme qui n'est pas une date ISO reste refusée", () => {
    for (const mauvais of ["", "04.09.2026", "2026-9-4", "61005-02-20", "n'importe quoi"])
      expect(anzeige(mauvais), JSON.stringify(mauvais)).toContain(INVITATION);
  });

  it("l'input NATIF survit dessous, avec sa valeur brute — 84 appelants en dépendent", () => {
    // La valeur refusée par le CALQUE ne doit pas être effacée du champ : le
    // dépôt la refuse ailleurs et la nomme, elle ne disparaît pas en silence.
    expect(rendre({ value: "0026-09-04" })).toContain('value="0026-09-04"');
  });
});
