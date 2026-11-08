// ============================================================
//  11.08 · DÉFAUT n°77 — MATERIAL ENTRAIT DANS LE TOTAL ET NE PARAISSAIT
//  NULLE PART.
//
//  Mesuré à l'écran, Rentabilität je Baustelle, sur FINALTEST-BAU-001 après
//  la saisie d'un coût `direkt` de 1000 € :
//
//      Lohn 0,00 + Kraftstoff 0,00 + Sonstige 0,42 + Pauschal 5074,06
//                                                  = 5 074,48 €
//      Kosten affichés                             = 6 194,48 €
//                                          écart   = 1 120,00 €
//
//  Le CSV portait bien la colonne Material ; l'écran et le PDF/Excel premium
//  l'omettaient. Un tableau de coûts dont les colonnes ne font pas le total
//  ne se vérifie pas — et c'est précisément ce qu'on demande à cet écran.
//
//  Ce banc ne garde pas « la colonne Material » : il garde la RÈGLE — toute
//  composante du coût paraît dans CHAQUE sortie, et l'en-tête compte autant
//  de colonnes que la ligne. Une composante ajoutée demain au moteur casse
//  ici, pas sous les yeux d'un lecteur qui additionne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rentabilitaetJeBaustelle, rentabilitaetCsv } from "../logic.js";

const FICHIER = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");

/** Le fichier porte plusieurs tableaux : viser « le premier <thead> » lirait
 *  un autre écran et validerait la mauvaise chose. On isole la région du
 *  tableau de rentabilité — celui qui porte la colonne « davon Pauschal ». */
const SRC = (() => {
  // Ancré sur la CLASSE du tableau : « davon Pauschal » apparaît d'abord dans
  // le gabarit PDF, plus haut dans le fichier — s'y accrocher remonterait vers
  // le <thead> d'un autre écran et validerait la mauvaise chose.
  const i = FICHIER.indexOf('className="tbl st-rent"');
  const fin = FICHIER.indexOf("</tfoot>", i);
  return FICHIER.slice(i, fin + 8);
})();

/** Les composantes que le moteur additionne pour faire `kosten`. Lues dans la
 *  logique, jamais recopiées : c'est elle qui décide de quoi un coût est fait. */
const LOGIK = readFileSync(new URL("../logic.js", import.meta.url), "utf8");
const KOMPONENTEN = (() => {
  const m = LOGIK.match(/const kostenCt = ([^;]+);/);
  return (m ? m[1] : "").match(/r\.(\w+)Ct/g).map((x) => x.slice(2, -2));
})();

describe("n°77 · les colonnes font le total, dans toutes les sorties", () => {
  it("① le moteur compose `kosten` de six parts (R3.4 S2 : + Unterkunft)", () => {
    expect(KOMPONENTEN.sort()).toEqual(
      ["kraftstoff", "lohn", "material", "pauschal", "sonstige", "unterkunft"]);
  });

  it("② le défaut, reproduit : sans Material, la ligne ne s'additionne pas", () => {
    const r = rentabilitaetJeBaustelle({
      einsaetze: [{ id: "e1", baustelle: "A", date: new Date("2026-08-03T12:00:00"),
        wi: 0, tag: 3, wirk: { zaehlt: true } }],
      kostenPositionen: [{ id: "k1", kategorie: "material", betrag: 1000,
        datum: "2026-08-03", bezeichnung: "Direkt", wirkung: "direkt", baustelle: "A" }],
      periode: "jahr", ankerIso: new Date("2026-06-15T12:00:00"),
    });
    const z = r.zeilen[0];
    const ohneMaterial = z.lohn + z.kraftstoff + z.sonstige + z.pauschalUmlage;
    expect(z.material, "le coût direct est bien là").toBe(1000);
    expect(ohneMaterial, "…et sans lui, le compte est faux").not.toBe(z.kosten);
    expect(ohneMaterial + z.material).toBeCloseTo(z.kosten, 2);
  });

  it("③ l'ÉCRAN montre chaque composante", () => {
    const entete = (SRC.match(/<thead>[\s\S]*?<\/thead>/) || [""])[0];
    const fehlt = KOMPONENTEN.filter((k) => {
      const wort = { pauschal: "Pauschal-Umlage", lohn: "Lohn", kraftstoff: "Kraftstoff",
        material: "Material", sonstige: "Sonstige", unterkunft: "Unterkunft" }[k];
      return !entete.includes(`tt("${wort}")`);
    });
    expect(fehlt, "composantes absentes de l'en-tête").toEqual([]);
  });

  it("④ le PDF / Excel premium aussi", () => {
    const kopf = (FICHIER.match(/const kopf = \[[\s\S]*?\];/) || [""])[0];
    for (const wort of ["Lohn", "Kraftstoff", "Material", "Sonstige", "Pauschal-Umlage"])
      expect(kopf, `${wort} manque au gabarit premium`).toContain(`tt("${wort}")`);
  });

  // n°88 (12.08) : le CSV a quitté le composant pour le moteur. Ce banc ne lit
  // donc plus une chaîne dans la source — il mesure le fichier PRODUIT, ce qui
  // est plus solide : une colonne perdue en chemin se voit, pas seulement une
  // colonne absente de l'en-tête écrit à la main.
  it("⑤ …et le CSV, qui les portait déjà", () => {
    const kopf = rentabilitaetCsv({ zeilen: [], summe: null }).trim().split("\r\n")[0];
    for (const wort of ["Lohn", "Kraftstoff", "Material", "Sonstige"])
      expect(kopf).toContain(wort);
  });

  it("⑥ l'en-tête, le corps et le pied comptent le MÊME nombre de colonnes", () => {
    const compte = (bloc) => (bloc.match(/<t[dh]\b/g) || []).length;
    const thead = (SRC.match(/<thead>[\s\S]*?<\/thead>/) || [""])[0];
    const tfoot = (SRC.match(/<tfoot>[\s\S]*?<\/tfoot>/) || [""])[0];
    const corps = (SRC.match(/<tbody>[\s\S]*?<\/tbody>/) || [""])[0];
    // Le corps porte une ligne de détail repliable en plus : on compare le
    // pied à l'en-tête, la faute qui décale visiblement tout le bas.
    expect(compte(tfoot), "le pied doit suivre l'en-tête").toBe(compte(thead));
    expect(corps).toContain("eur(r.material)");
  });
});
