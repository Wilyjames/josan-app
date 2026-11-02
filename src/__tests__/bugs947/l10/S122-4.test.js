// ============================================================
//  BUGS-947 / L10 · S122-4 et S122-6 — UN CHAMP VIDE N'EST PAS UN ZERO.
//
//  L'editeur de barome avait DEUX lecteurs pour la meme saisie :
//  `Number(String(x).replace(",", "."))` pour construire les poids, et un
//  autre test pour decider si un champ etait « ungueltig ». `Number("")`
//  vaut 0 : un champ laisse vide entrait donc dans la ponderation comme un
//  zero decide, pendant que l'ecran le declarait tantot valide tantot pas
//  selon le lecteur. Un zero qui veut dire « ce critere ne compte pas » et un
//  vide qui veut dire « je n'ai rien dit » ne s'ecrivent pas pareil — c'est la
//  doctrine U0.3 de ce depot, et c'est de l'argent : ces poids classent les
//  gens par cout.
//
//  Un seul lecteur, `zahlVon`, pour les deux usages. Qui veut zero tape zero.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/BaremEditor.jsx", import.meta.url), "utf8");

// Le harnais : le lecteur unique, et les deux usages qui le partagent.
const zahlVon = (x) => {
  const roh = String(x == null ? "" : x).trim();
  if (roh === "") return null;
  const n = Number(roh.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const SCHLUESSEL = ["kosten", "stabilitaet", "erfahrung"];
const lesen = (werte, fremde = {}) => ({
  eigene: { ...fremde, ...Object.fromEntries(SCHLUESSEL
    .map((k) => [k, zahlVon(werte[k])]).filter(([, v]) => v !== null)) },
  ungueltig: SCHLUESSEL.filter((k) => zahlVon(werte[k]) === null),
});

describe("S122-4/S122-6 · un champ vide ne devient pas un poids", () => {
  it("le vide n'entre PAS dans la ponderation, et il est nomme", () => {
    const r = lesen({ kosten: "", stabilitaet: "2", erfahrung: "   " }, { kosten: 7 });
    // Le poids d'origine survit : on n'a rien dit, donc on n'a rien change.
    expect(r.eigene.kosten).toBe(7);
    expect(r.eigene.stabilitaet).toBe(2);
    expect(r.ungueltig).toEqual(["kosten", "erfahrung"]);
  });

  it("un zero TAPE est un zero, et il est valide", () => {
    const r = lesen({ kosten: "0", stabilitaet: "0,0", erfahrung: "-1,5" });
    expect(r.eigene).toEqual({ kosten: 0, stabilitaet: 0, erfahrung: -1.5 });
    expect(r.ungueltig).toEqual([]);
  });

  it("ce qui n'est pas un nombre ne devient pas zero non plus", () => {
    for (const mauvais of ["abc", "--", "1,2,3", null, undefined, {}]) {
      expect(zahlVon(mauvais)).toBeNull();
    }
    expect(zahlVon("Infinity")).toBeNull();
  });

  it("les deux usages lisent la MEME porte — jamais deux verdicts", () => {
    for (const v of ["", "0", "abc", "2,5", "  ", "-3"]) {
      const r = lesen({ kosten: v, stabilitaet: "1", erfahrung: "1" });
      expect(("kosten" in r.eigene)).toBe(!r.ungueltig.includes("kosten"));
    }
  });

  it("le fichier n'a plus qu'un seul lecteur", () => {
    expect(SRC).toMatch(/const zahlVon = \(x\) => \{/);
    expect(SRC).toMatch(/\.map\(\(k\) => \[k, zahlVon\(werte\[k\]\)\]\)/);
    expect(SRC).toMatch(/const ungueltig = GEWICHT_SCHLUESSEL\.filter\(\(k\) => zahlVon\(werte\[k\]\) === null\);/);
    // Et plus de lecture directe par `Number(...)` de la saisie.
    expect(SRC).not.toMatch(/Number\(String\(werte\[k\]/);
  });
});
