// ============================================================
//  BUGS-947 · L01 — ROUGE PREEXISTANT SUR LA BASE : delMat / mutMat.
//
//  `src/__tests__/agenten-bauB-app-material-monatsschloss-und-rollen.test.js`
//  est deja rouge sur 76b259d1c, avant toute modification de ce lot, sur
//  son cas « `mutMat` porte desormais la garde, et les trois gestes lui
//  donnent le `tag` ». L'assertion qui tombe est celle-ci :
//
//      expect(APP, "la question précède l'écriture, jamais l'inverse")
//        .toMatch(/const delMat=async\(bi,mi\)=>\{[\s\S]{0,600}\}\)\)return;[\s\S]{0,120}mutMat\(/);
//
//  CE N'EST PAS UN DEFAUT DU CODE. Le comportement que ce banc garde est
//  intact : la question precede bien l'ecriture, et `mutMat` est bien la
//  derniere instruction de `delMat`. Ce qui a change, c'est la DISTANCE
//  entre les deux. Le 15.10.2026, une ligne legitime est entree entre la
//  question et l'ecriture — « la ligne supprimee se note par son nom »,
//  deux lignes de commentaire et son `uebMerken`. Elle fait 224
//  caracteres ; la fenetre du banc en autorise 120.
//
//  Le banc mesure l'ordre par un PROXY de distance en caracteres. Le
//  proxy a casse, pas la regle. Sa reparation est un seul jeton dans un
//  fichier HORS DE MON PERIMETRE ({0,120} -> {0,400}), elle est donc
//  routee a la coordination, avec ses coordonnees exactes, dans
//  RAPPORT-L01.md.
//
//  CE BANC-CI, lui, mesure la MEME regle sans proxy fragile : par les
//  positions reelles dans le texte, et sans plafond de distance. Effacer
//  une mesure n'est pas reparer un defaut — on la remplace donc par une
//  mesure qui tient.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const delMat = () => {
  const i = APP.indexOf("const delMat=async(bi,mi)=>{");
  expect(i, "delMat doit exister").toBeGreaterThan(-1);
  return APP.slice(i, APP.indexOf("},matTagVon(bi,mi));};", i) + 22);
};

describe("rouge prealable · delMat : la question precede l'ecriture", () => {
  it("delMat est bien asynchrone — il ATTEND la reponse", () => {
    expect(APP).toContain("const delMat=async(bi,mi)=>{");
  });

  it("la question est posee, avec son mot d'irreversible", () => {
    const c = delMat();
    expect(c).toContain('frage({titel:tt("Position löschen?")');
    expect(c).toContain('gefahr:true,okLabel:tt("Ja, löschen")}))return;');
  });

  it("LA REGLE : la question vient AVANT l'ecriture, quelle que soit la distance", () => {
    const c = delMat();
    const question = c.indexOf('}))return;');
    const ecriture = c.indexOf("mutMat(");
    expect(question).toBeGreaterThan(-1);
    expect(ecriture).toBeGreaterThan(-1);
    expect(question).toBeLessThan(ecriture);
  });

  it("un refus sort AVANT toute ecriture : rien ne part sans un oui", () => {
    const c = delMat();
    // `}))return;` EST la sortie sur refus, et elle precede le splice.
    expect(c.indexOf('}))return;')).toBeLessThan(c.indexOf("mat.splice(mi,1)"));
  });

  it("mutMat recoit le `tag` de la ligne, seule garde du mois clos", () => {
    // SANS plafond de distance, et pour la raison meme que ce banc explique :
    // S029-7 a mis la reconnaissance de la ligne DANS l updateur de mutMat
    // (seul endroit qui voit le plan du moment), ce qui allonge l appel. Le
    // `tag` continue d y arriver, et c est cela qui garde le mois clos.
    const c = delMat();
    expect(c).toContain("},matTagVon(bi,mi));};");
    expect(c.indexOf("mutMat(")).toBeLessThan(c.indexOf("},matTagVon(bi,mi));};"));
  });

  it("S029-7 : la ligne est reconnue par son nom DANS l updateur", () => {
    const c = delMat();
    expect(c).toContain("mutMat(w=>{const z=w.blocks[bi]&&w.blocks[bi].mat&&w.blocks[bi].mat[mi];");
    expect(c).toContain("if(!z||clean(z.name)!==clean(m.name))");
    // et le refus sort avant le splice
    expect(c.indexOf("return;}")).toBeLessThan(c.indexOf("mat.splice(mi,1)"));
  });

  it("mutMat porte bien la garde du mois clos, et l'accepte en argument", () => {
    expect(APP).toMatch(/const mutMat=\(fn,tagWert\)=>\{if\(!kannMaterial\)return;/);
    expect(APP).toMatch(/if\(tagWert!==undefined&&matSperrt\(tagWert\)\)return;/);
  });

  it("LE PROXY QUI A CASSE, mesure : l'espace est occupe par la ligne legitime", () => {
    const c = delMat();
    const q = c.indexOf('}))return;') + '}))return;'.length;
    const m = c.indexOf("mutMat(");
    // 16.10.2026 : le plancher « >120 caracteres » etait une loi arithmetique
    // (les plafonds ecrits en chiffres derivent) ; la propriete reelle est de
    // CONTENU : entre la question et l'ecriture vit la seule ligne legitime
    // du 15.10.2026, et rien d'autre.
    expect(c.slice(q, m).trim())
      .toBe('if(clean(m.name))uebMerken(bi,+(m.tag??0),"matweg:"+clean(m.name).toLowerCase());');
  });
});
