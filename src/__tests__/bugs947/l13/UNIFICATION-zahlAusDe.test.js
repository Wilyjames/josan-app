// ============================================================
//  BUGS-947 · L13 · n°319 — UNE REGLE D ARGENT N A QU UNE SEULE ECRITURE.
//
//  Trois lots de la campagne ont eu besoin de lire un nombre allemand le
//  meme jour, et aucun n avait le droit de toucher `src/lib/**` : chacun a
//  donc ecrit SA copie — `statistik/wirtschaft.js`, `unterkunft/logic.js`,
//  `projekte/logic.js`, 57 points d appel. Trois copies d une regle qui
//  decide de montants est exactement la forme qui derive, et elle avait
//  DEJA commence : l une ecrivait le signe euro en glyphe litteral la ou
//  les deux autres l echappaient. C est cette irregularite qui l a fait
//  voir — pas une relecture.
//
//  La fenetre de bureau a tranche : L13 unifie, avec un CRITERE DE NOM et
//  pas un nom impose — « le nom dit ce que la valeur EST, et il ne
//  collisionne pas ». Les deux contraintes etaient deja mesurees :
//   · la fonction LIT une ecriture allemande vers un nombre, elle ne
//     formate pas → « la Zahl AUS un texte allemand », `zahlAusDe` ;
//   · `zahlDe` est DEJA PRIS par un const prive de
//     `kraftstoff/verbrauchSchaetzung.js` qui fait l INVERSE — c est le
//     piege n°3, et deux fonctions de sens oppose sous un meme nom ne
//     font crier aucun banc.
//
//  CE BANC TIENT L UNIFICATION ELLE-MEME : une seule definition dans tout
//  le depot, six importeurs qui vont la chercher a sa source, aucune copie
//  survivante, et le comportement inchange au centime.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlAusDe } from "../../../lib/format.js";

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const FORMAT = lis("../../../lib/format.js");
const MODULES = [
  "../../../modules/statistik/wirtschaft.js",
  "../../../modules/unterkunft/logic.js",
  "../../../modules/projekte/logic.js",
];
const ECRANS = [
  "../../../modules/statistik/components/Wirtschaft.jsx",
  "../../../modules/statistik/components/WirtschaftCockpit.jsx",
  "../../../modules/unterkunft/components/UnterkunftEntscheidung.jsx",
];

// ------------------------------------------------------------
//  ① UNE SEULE ECRITURE, ET ELLE EST DANS LA MAISON COMMUNE
// ------------------------------------------------------------
describe("Une seule definition, et six importeurs", () => {
  it("la source unique vit dans `lib/format.js`", () => {
    expect(FORMAT).toMatch(/export function zahlAusDe\(roh\) \{/);
    // Le corps, au complet : c est lui qui decide des montants.
    expect(FORMAT).toMatch(/if \(t\.includes\(","\)\) t = t\.replace\(\/\\\.\/g, ""\)\.replace\(",", "\."\);/);
    expect(FORMAT).toMatch(/return Number\.isFinite\(n\) \? n : null;/);
    // L irregularite qui a fait voir les trois copies — un glyphe euro
    // litteral a cote de deux echappements — ne revient pas a la source.
    expect(FORMAT).toMatch(/replace\(\/\[\\s\\u00a0\\u20ac\]\/g, ""\)/);
    expect(FORMAT).toMatch(/replace\(\/\[\\u2212\\u2013\\u2014\]\/g, "-"\)/);
  });

  it("AUCUN module ne garde sa copie — c est tout l objet de l unification", () => {
    for (const rel of MODULES) {
      const src = lis(rel);
      expect(src, `${rel} ne redefinit pas`).not.toMatch(/function zahlAusDe/);
      expect(src, `${rel} ne redefinit pas non plus en const`).not.toMatch(/const zahlAusDe\s*=/);
      // …et il n a pas refait la lecture sous un autre nom, ce qui serait
      // la meme derive avec un deguisement.
      expect(src, `${rel} ne refait pas la lecture a la main`)
        .not.toMatch(/\.replace\(\/\\\.\/g, ""\)\.replace\(",", "\."\)/);
    }
  });

  it("les trois modules et les trois ecrans la prennent a sa SOURCE", () => {
    for (const rel of [...MODULES, ...ECRANS]) {
      const src = lis(rel);
      expect(src, rel).toMatch(/import \{[^}]*\bzahlAusDe\b[^}]*\} from "[./]*lib\/format\.js";/);
      // Jamais au voisin : un import de module a module recreerait la
      // facade a trois noms que l unification vient de retirer.
      expect(src, `${rel} ne passe pas par un module voisin`)
        .not.toMatch(/zahlAusDe[^\n]*\} from "\.\.\/(wirtschaft|logic)\.js"/);
    }
  });

  it("et le nom ne collisionne pas : le `zahlDe` de kraftstoff fait l INVERSE", () => {
    const k = lis("../../../modules/kraftstoff/verbrauchSchaetzung.js");
    // Lui FORMATE (nombre → « 12,3 ») ; la notre LIT. Sous un meme nom,
    // l importeur distrait obtient un type pour l autre, sans erreur.
    expect(k).toMatch(/const zahlDe = \(x\) => String\(/);
    expect(FORMAT, "notre export ne s appelle pas `zahlDe`")
      .not.toMatch(/export (function|const) zahlDe\b/);
  });

  it("le pourquoi du nom et du demenagement est ECRIT a la source", () => {
    // Une unification sans son motif se defait au prochain lot pressé.
    expect(FORMAT).toMatch(/verbrauchSchaetzung\.js/);
    expect(FORMAT).toMatch(/57 points d.appel/);
    for (const rel of MODULES)
      expect(lis(rel), `${rel} dit ou la lecture est partie`)
        .toMatch(/src\/lib\/format\.js/);
  });
});

// ------------------------------------------------------------
//  ② LE COMPORTEMENT N A PAS BOUGE D UN CENTIME
// ------------------------------------------------------------
describe("Le comportement, repris des trois bancs d origine", () => {
  it("la VIRGULE decide : les points sont alors des milliers", () => {
    expect(zahlAusDe("1.150,50")).toBe(1150.5);
    expect(zahlAusDe("1150,50")).toBe(1150.5);
    expect(zahlAusDe("1 150,50")).toBe(1150.5);
    expect(zahlAusDe("1,5")).toBe(1.5);
  });

  it("sans virgule : trois chiffres par groupe = milliers, sinon decimale anglaise", () => {
    expect(zahlAusDe("1.150")).toBe(1150);
    expect(zahlAusDe("1.234.567")).toBe(1234567);
    expect(zahlAusDe("1.5")).toBe(1.5);
    expect(zahlAusDe("1500.50")).toBe(1500.5);
  });

  it("l euro, l espace insecable et les trois tirets unicode tombent", () => {
    expect(zahlAusDe("1.150,50 €")).toBe(1150.5);
    expect(zahlAusDe("1 150,50")).toBe(1150.5);
    expect(zahlAusDe("−120,50")).toBe(-120.5);
    expect(zahlAusDe("–120")).toBe(-120);
  });

  it("CE QUI N EST PAS UN NOMBRE REND `null`, JAMAIS 0 — c est la regle", () => {
    for (const x of ["", "   ", "ungefähr", "k.A.", "1,2,3", "abc", null, undefined, NaN])
      expect(zahlAusDe(x), String(x)).toBeNull();
  });

  it("mais un vrai zero reste un zero : une absence et un zero diffèrent", () => {
    expect(zahlAusDe("0")).toBe(0);
    expect(zahlAusDe("0,00")).toBe(0);
    expect(zahlAusDe(0)).toBe(0);
  });

  it("un nombre reste lui-meme, un Infinity ne passe pas", () => {
    expect(zahlAusDe(1150.5)).toBe(1150.5);
    expect(zahlAusDe(Infinity)).toBeNull();
    expect(zahlAusDe(-Infinity)).toBeNull();
  });
});
