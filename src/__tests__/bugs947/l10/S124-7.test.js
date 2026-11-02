// ============================================================
//  BUGS-947 / L10 · S124-7 — DEUX CHAMPS POUR UNE SEULE VALEUR.
//
//  La Meldung de la Sakra se RANGE par article : `gemeldetSetzen`
//  (src/lib/nachweis.js) cherche `g.findIndex(x => txt(x.artikel) === a)`.
//  Le panneau posait pourtant un champ par LIGNE du plan. Deux lignes qui
//  portent le meme article — et le Baustellenkasten en a, une par periode —
//  montraient donc deux champs qui ecrivent la MEME entree : on en remplit
//  un, l'autre affiche la meme quantite, et declarer separement est
//  impossible. L'ecran promettait une precision que le rangement n'a pas.
//
//  Un article, un champ, et la quantite planifiee est la SOMME des lignes.
//  Une quantite inconnue reste inconnue : elle ne devient pas zero par
//  addition.
//
//  CE QUI RESTE A ROUTER : un rangement PAR LIGNE (meme article declare deux
//  fois) demanderait une cle de ligne dans `src/lib/nachweis.js`, hors du
//  perimetre du lot L10.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gemeldetSetzen, lnwTagNormalisieren } from "../../../lib/nachweis.js";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/NachweisPanel.jsx", import.meta.url), "utf8");

// Le harnais : le regroupement tel qu'il est ecrit dans le panneau.
function meldungZeilen(material) {
  const aus = [];
  const platz = new Map();
  for (const m of material) {
    const k = String((m && m.artikel) || (m && m.name) || "");
    if (platz.has(k)) {
      const z = aus[platz.get(k)];
      if (m.menge != null) z.menge = (z.menge == null ? 0 : z.menge) + Number(m.menge);
      continue;
    }
    platz.set(k, aus.length);
    aus.push({ ...m, menge: m.menge == null ? null : Number(m.menge) });
  }
  return aus;
}

const MATERIAL = [
  { quelle: "plan", artikel: "schienenprofil", menge: 12 },
  { quelle: "plan", artikel: "kleineisen", menge: 300 },
  { quelle: "plan", artikel: "schienenprofil", menge: 8 },
];

describe("S124-7 · un article, un champ de Meldung", () => {
  it("le rangement est bien PAR ARTICLE — deux lignes se melangeraient", () => {
    let z = { lnw: {} };
    z = gemeldetSetzen(z, "schienenprofil", "12");
    z = gemeldetSetzen(z, "schienenprofil", "8");
    // La seconde ecriture REMPLACE la premiere : il n'y a qu'une entree.
    expect((lnwTagNormalisieren(z.lnw) || {}).gemeldet).toEqual([{ artikel: "schienenprofil", menge: 8 }]);
  });

  it("deux lignes du meme article ne donnent qu'une ligne de Meldung", () => {
    const z = meldungZeilen(MATERIAL);
    expect(z.map((x) => x.artikel)).toEqual(["schienenprofil", "kleineisen"]);
  });

  it("la quantite planifiee du champ est la SOMME de ses lignes", () => {
    expect(meldungZeilen(MATERIAL)[0].menge).toBe(20);
  });

  it("une quantite inconnue reste inconnue, et ne devient pas zero", () => {
    expect(meldungZeilen([{ artikel: "a", menge: null }])[0].menge).toBeNull();
    // Une ligne connue plus une inconnue : on additionne ce qu'on sait.
    expect(meldungZeilen([{ artikel: "a", menge: null }, { artikel: "a", menge: 5 }])[0].menge).toBe(5);
    expect(meldungZeilen([{ artikel: "a", menge: 5 }, { artikel: "a", menge: null }])[0].menge).toBe(5);
  });

  it("les lignes saisies dans le Schicht-Detail gardent leur identite", () => {
    const z = meldungZeilen([
      { quelle: "schicht", index: 0, name: "Sonderprofil", menge: 2 },
      { quelle: "schicht", index: 1, name: "Anderes", menge: 1 },
    ]);
    expect(z).toHaveLength(2);
  });

  it("le panneau rend bien ses lignes de Meldung depuis le regroupement", () => {
    expect(SRC).toMatch(/const meldungZeilen = \(\(\) => \{/);
    expect(SRC).toMatch(/: meldungZeilen\.map\(\(m, i\) => \{/);
    // Et plus depuis la liste brute.
    expect(SRC).not.toMatch(/: material\.map\(\(m, i\) => \{\s*\n\s*const art = artikelVon/);
  });
});
