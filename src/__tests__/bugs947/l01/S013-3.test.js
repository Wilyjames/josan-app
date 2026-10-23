// ============================================================
//  BUGS-947 · L01 · S013-3 — DEUX GRAPHIES, DEUX LIGNES, CHACUNE
//  COMPTANT LES DEUX.
//
//  La vue trimestrielle bâtissait sa liste de noms par
//  `[...new Set(weeks.flatMap(x=>x.E.map(e=>e.name)))]` — un dédoublonnage
//  par CHAINE EXACTE. Mais les cellules, elles, s'apparient par
//  `gleicherName`, qui passe par `namensSchluessel`. « Ali Yilmaz » et
//  « ali  yilmaz » donnaient donc DEUX lignes, et chacune ramassait les
//  vacations des deux graphies : le même travail compté deux fois, dans
//  deux lignes qui s'annonçaient comme deux personnes.
//
//  Le dédoublonnage passe à `namensSchluessel` — la même clé que
//  l'appariement — et garde la PREMIERE graphie vue comme libellé.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { namensSchluessel, gleicherName } from "../../../lib/format.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// Les deux regles, rejouees cote a cote sur les memes donnees.
const avant = (weeks) => [...new Set(weeks.flatMap((x) => x.E.map((e) => e.name)))].sort();
const apres = (weeks) => [...weeks.flatMap((x) => x.E.map((e) => e.name)).reduce((mp, n) => {
  const k = namensSchluessel(n);
  if (k && !mp.has(k)) mp.set(k, n);
  return mp;
}, new Map()).values()].sort();

describe("S013-3 · les lignes se dedoublonnent par la cle d'appariement", () => {
  const weeks = [
    { E: [{ name: "Ali Yilmaz", net: 480 }, { name: "ali  yilmaz", net: 480 }] },
    { E: [{ name: "Ali Yilmaz", net: 480 }] },
  ];

  it("le piege est reel : les deux graphies s'apparient deja", () => {
    expect(gleicherName("Ali Yilmaz", "ali  yilmaz")).toBe(true);
    expect(namensSchluessel("Ali Yilmaz")).toBe(namensSchluessel("ali  yilmaz"));
  });

  it("LE DEFAUT : deux lignes la ou il y a UN homme", () => {
    expect(avant(weeks)).toHaveLength(2);
    expect(apres(weeks)).toHaveLength(1);
  });

  it("chaque ancienne ligne comptait les vacations DES DEUX graphies", () => {
    // Les cellules s'apparient par gleicherName : chacune des deux lignes
    // ramassait donc les trois vacations. Trois comptees deux fois = six.
    const cells = (name) => weeks.map(({ E }) => E.filter((e) => gleicherName(e.name, name)).length);
    const sommeAvant = avant(weeks).reduce((s, n) => s + cells(n).reduce((a, b) => a + b, 0), 0);
    const sommeApres = apres(weeks).reduce((s, n) => s + cells(n).reduce((a, b) => a + b, 0), 0);
    expect(sommeAvant).toBe(6);
    expect(sommeApres).toBe(3);
  });

  it("la PREMIERE graphie vue reste le libelle de la ligne", () => {
    expect(apres(weeks)).toEqual(["Ali Yilmaz"]);
    expect(apres([{ E: [{ name: "ali  yilmaz" }, { name: "Ali Yilmaz" }] }])).toEqual(["ali  yilmaz"]);
  });

  it("un nom vide ne fabrique pas une ligne fantome", () => {
    expect(apres([{ E: [{ name: "" }, { name: "  " }, { name: "Ali" }] }])).toEqual(["Ali"]);
  });
});

describe("S013-3 · l'ecran bati sur la bonne cle", () => {
  it("l'ancien Set par chaine exacte a disparu", () => {
    expect(APP).not.toContain("const names=[...new Set(weeks.flatMap(x=>x.E.map(e=>e.name)))].sort();");
    expect(APP).toContain("const names=[...weeks.flatMap(x=>x.E.map(e=>e.name)).reduce((mp,n)=>{const k=namensSchluessel(n);if(k&&!mp.has(k))mp.set(k,n);return mp;},new Map()).values()].sort();");
  });
});
