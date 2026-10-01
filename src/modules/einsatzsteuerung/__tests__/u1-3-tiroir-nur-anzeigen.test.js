// ============================================================
//  E1 · U1.3 — LE TIROIR NE FAIT QU'APPELER ET DESSINER.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §7 D5 et §6 —
//      « le tiroir dans App.jsx : appel + rendu SEULEMENT. Pas de logique
//        métier dans le monolithe. »
//  Et le précédent que le concept cite lui-même : `planungsAssistent.js` a
//  été sorti d'`App.jsx` « sans toucher à l'écran » — le legacy ne fait plus
//  que fournir le contexte et appeler.
//
//  CE QUE « APPEL + RENDU » VEUT DIRE CONCRÈTEMENT. Si le monolithe devait
//  grouper les constats par personne, décider de l'ordre des couches, ou
//  choisir quelles sections afficher, la logique serait revenue chez lui par
//  la porte de service — et le prochain qui la modifie devrait la chercher à
//  deux endroits. Donc `befundAnsicht` forme les sections ; l'écran boucle.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  l'ordre des couches est FIXE et il a un sens : ce qui empêche,
//       puis ce qui alerte, puis ce qu'on ignore.
//   F2  une couche vide ne produit PAS de section. Un tiroir qui affiche
//       trois titres vides apprend à ne plus être lu.
//   F3  les constats sont groupés PAR PERSONNE — l'Einsatzleiter raisonne
//       par homme, pas par code.
//   F4  chaque point garde son motif ET sa réparation jusqu'à l'écran.
//   F5  un Befund vide rend une liste vide, pas une exception.
//   F6  le monolithe n'a pas de deuxième implémentation : `App.jsx` appelle
//       `befundAnsicht` et ne reconstruit ni groupe ni ordre.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { befundAnsicht, befund, planungsKontext, EBENE, HINWEIS, SPERRE } from "../logic.js";

// n°393 — la clé se fabrique comme le plan la fabrique, jamais à la main.
import { arbzgSchluessel } from "../../../lib/format.js";
const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "" };
const SD = { mitarbeiter: [ANNA, BERND] };
const ISO = "2026-08-19";
const DATUM = new Date(2026, 7, 19);

// B3 (01.10.2026) : le registre `state:qualis` est LU ET VIDE (`[]`). Sans cette clé il
// serait « pas lu », et le Befund le dirait (HINWEIS.QUALIS_UNGELESEN) : ce banc
// parle d'un contexte complet, donc il le déclare complet.
const kontext = planungsKontext({
  stammdaten: SD,
  qualis: [],
  antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: ANNA.id,
    name: ANNA.name, von: ISO, bis: ISO, art: "Urlaub" }],
  arbzg: { [arbzgSchluessel(ANNA.name, 2)]: [">10h"] },
});

const entwurf = {
  datum: DATUM, tag: 2, baustelle: "Frankfurt",
  posten: [{ ma: ANNA, funktion: "100 SI" }, { ma: BERND, funktion: "100 SI" }],
};

describe("U1.3 — le tiroir ne fait qu'appeler et dessiner", () => {
  const sek = befundAnsicht(befund(kontext, entwurf));

  it("F1 · l'ordre des couches est fixe : empêche, alerte, ignore", () => {
    expect(sek.map((s) => s.ebene)).toEqual([EBENE.A, EBENE.B, EBENE.D]);
  });

  it("F2 · une couche vide ne produit pas de section", () => {
    const propre = befundAnsicht(befund(planungsKontext({ stammdaten: SD, qualis: [] }),
      { datum: DATUM, tag: 2, posten: [{ ma: ANNA, funktion: "100 SI" }] }));
    expect(propre, "rien a signaler = rien a afficher").toEqual([]);
    // et une seule couche pleine ne fabrique pas les deux autres
    const nurD = befundAnsicht(befund(planungsKontext({ stammdaten: SD, qualis: [] }),
      { datum: DATUM, tag: 2, posten: [{ ma: BERND, funktion: "100 SI" }] }));
    expect(nurD.map((s) => s.ebene)).toEqual([EBENE.D]);
  });

  it("F3 · les constats sont groupés par personne", () => {
    const a = sek.find((s) => s.ebene === EBENE.A);
    expect(a.zeilen.map((z) => z.wer)).toEqual([ANNA.name]);
    expect(a.anzahl).toBe(1);
    const d = sek.find((s) => s.ebene === EBENE.D);
    expect(d.zeilen.map((z) => z.wer)).toEqual([BERND.name]);
  });

  it("F4 · chaque point garde son motif ET sa réparation jusqu'à l'écran", () => {
    for (const s of sek) {
      for (const z of s.zeilen) {
        expect(z.wer).toBeTruthy();
        for (const p of z.punkte) {
          expect(p.text, `${p.code} sans motif`).toBeTruthy();
          expect(p.fix, `${p.code} sans reparation`).toBeTruthy();
        }
      }
    }
    // les codes attendus sont bien la, chacun dans sa couche
    expect(sek.find((s) => s.ebene === EBENE.A).zeilen[0].punkte[0].code).toBe(SPERRE.ABWESEND);
    expect(sek.find((s) => s.ebene === EBENE.B).zeilen[0].punkte[0].code).toBe(HINWEIS.ARBZG);
    expect(sek.find((s) => s.ebene === EBENE.D).zeilen[0].punkte[0].code).toBe(HINWEIS.KEINE_ADRESSE);
  });

  it("F5 · un Befund vide rend une liste vide, pas une exception", () => {
    for (const b of [undefined, null, { a: [], b: [], d: [] }]) {
      expect(befundAnsicht(b)).toEqual([]);
    }
  });

  it("F6 · le monolithe appelle, il ne reconstruit pas", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(src, "le tiroir passe par la vue du module").toContain("befundAnsicht(");
    // `befund` est DEJA pris dans ce scope (le rapport de l'assistant) :
    // sans alias l'appel se resolvait sur un OBJET et le tiroir plantait a
    // l'ouverture. Ce banc fige l'alias pour que la collision ne revienne pas.
    expect(src, "l'import est alias pour ne pas heurter le `befund` local")
      .toContain("befund as schichtBefund");
    // et le monolithe ne refait ni le groupement ni l'ordre des couches
    expect(src).not.toContain("EBENE_TITEL");
    expect(src).not.toContain('.filter(x=>x.ebene===');
  });
});
