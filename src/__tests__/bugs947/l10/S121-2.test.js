// ============================================================
//  BUGS-947 / L10 · S121-2 et S121-4 — LE COLLAGE D'ADRESSES.
//
//  Deux defauts dans la meme porte, celle qui lit un collage « Nom<TAB>Adresse »
//  venu d'un tableur :
//
//  S121-2 · L'ADRESSE CHANGEAIT DE TEXTE. `split(/\t|;/)` puis `join(",")`
//  recomposait tout ce qui suivait le nom : « Musterweg 1; Hinterhof » — une
//  forme que les tableurs produisent — ressortait « Musterweg 1, Hinterhof ».
//  C'est l'adresse ENREGISTREE qui n'etait plus celle collee, et c'est de
//  cette adresse que partent ensuite les distances et les kilometres payes.
//
//  S121-4 · UNE ADRESSE PRIVEE SUR LA MAUVAISE FICHE. `find()` posait
//  l'adresse sur la PREMIERE personne de ce nom, en silence : deux homonymes
//  sans adresse, et l'une recevait le domicile de l'autre. Et le meme nom
//  colle deux fois ne gardait que la DERNIERE ligne, sans le dire. Un nom qui
//  designe deux personnes ne designe personne : il part dans « non reconnu »,
//  ou l'utilisateur tranche.
//
//  Le harnais joue la forme EXACTE des deux fragments ; les citations
//  verifient que le fichier la porte.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/AdressenErfassen.jsx", import.meta.url), "utf8");

function zeilenLesen(text) {
  const out = {};
  for (const zeile of String(text || "").split(/\r?\n/)) {
    const t = zeile.trim();
    if (!t) continue;
    const i = t.search(/\t|;/);
    if (i < 0) continue;
    const name = t.slice(0, i).trim();
    const adr = t.slice(i + 1).trim();
    if (!name || !adr) continue;
    const k = name.toLowerCase();
    if (out[k]) { out[k] = { ...out[k], mehrfach: true }; continue; }
    out[k] = { adr, mehrfach: false };
  }
  return out;
}

function einfuegen(text, ohneMa) {
  const paare = zeilenLesen(text);
  const neu = {};
  const unbekannt = [];
  for (const [nameKlein, eintrag] of Object.entries(paare)) {
    const treffer = ohneMa.filter((x) => String(x.name || "").toLowerCase() === nameKlein);
    if (treffer.length === 1 && !eintrag.mehrfach) neu[treffer[0].id] = eintrag.adr;
    else unbekannt.push(nameKlein);
  }
  return { neu, unbekannt };
}

describe("S121-2 · l'adresse enregistree est celle qui a ete collee", () => {
  it("garde un point-virgule a l'interieur de l'adresse", () => {
    expect(zeilenLesen("Max Beispiel\tMusterweg 1; Hinterhof")).toEqual({
      "max beispiel": { adr: "Musterweg 1; Hinterhof", mehrfach: false },
    });
  });

  it("coupe au PREMIER separateur, meme quand c'est un point-virgule", () => {
    expect(zeilenLesen("Max Beispiel;Musterweg 1; Hinterhof")["max beispiel"].adr)
      .toBe("Musterweg 1; Hinterhof");
  });

  it("une tabulation dans l'adresse ne la recompose pas non plus", () => {
    expect(zeilenLesen("Max Beispiel\tMusterweg 1\tHinterhof")["max beispiel"].adr)
      .toBe("Musterweg 1\tHinterhof");
  });

  it("une ligne sans separateur, sans nom ou sans adresse n'entre pas", () => {
    expect(zeilenLesen("Max Beispiel")).toEqual({});
    expect(zeilenLesen("\tMusterweg 1")).toEqual({});
    expect(zeilenLesen("Max Beispiel\t   ")).toEqual({});
  });
});

describe("S121-4 · un nom qui designe deux personnes ne designe personne", () => {
  const ohneMa = [
    { id: "m1", name: "Max Beispiel" },
    { id: "m2", name: "Max Beispiel" },   // homonyme, lui aussi sans adresse
    { id: "m3", name: "Anna Beispiel" },
  ];

  it("ne pose rien sur un homonyme, et le DIT", () => {
    const r = einfuegen("Max Beispiel\tMusterweg 1", ohneMa);
    expect(r.neu).toEqual({});
    expect(r.unbekannt).toEqual(["max beispiel"]);
  });

  it("le meme nom colle deux fois est une question, pas une correction", () => {
    const r = einfuegen("Anna Beispiel\tMusterweg 1\nAnna Beispiel\tAnderer Weg 2", ohneMa);
    expect(r.neu).toEqual({});
    expect(r.unbekannt).toEqual(["anna beispiel"]);
  });

  it("un nom unique se pose, comme avant", () => {
    const r = einfuegen("Anna Beispiel\tMusterweg 1", ohneMa);
    expect(r.neu).toEqual({ m3: "Musterweg 1" });
    expect(r.unbekannt).toEqual([]);
  });

  it("un nom absent de la liste se dit aussi", () => {
    expect(einfuegen("Fremder Name\tMusterweg 1", ohneMa).unbekannt).toEqual(["fremder name"]);
  });
});

describe("le fichier porte bien ces deux formes", () => {
  it("coupe au premier separateur et garde le reste tel quel", () => {
    expect(SRC).toMatch(/const i = t\.search\(\/\\t\|;\/\);/);
    expect(SRC).toMatch(/const adr = t\.slice\(i \+ 1\)\.trim\(\);/);
    expect(SRC).not.toMatch(/\.split\(\/\\t\|;\/\)/);
  });

  it("compte les homonymes au lieu d'en choisir un", () => {
    expect(SRC).toMatch(/const treffer = ohneMa\.filter\(/);
    expect(SRC).toMatch(/if \(treffer\.length === 1 && !eintrag\.mehrfach\)/);
    expect(SRC).toMatch(/out\[k\] = \{ \.\.\.out\[k\], mehrfach: true \};/);
  });
});
