// ============================================================
//  Revue M1 (11.11.2026) · COLLISION — DEUX DISPONENTEN SUR LA MÊME CELLULE.
//
//  Wortlaut 241 ② : « Plusieur personne doivent pouvoir programmer le plan en
//  meme temps sans qu il y ai collision. »
//
//  LE CAS. A pose le curseur dans une cellule (« Anna », ou vide) et n'y
//  écrit rien. Pendant ce temps B y enregistre « Bernd » : le temps réel
//  l'apporte, mais le champ de A a le focus — il garde son texte (S01, c'est
//  voulu). A quitte la cellule (blur / Tab / Entrée) SANS AVOIR RIEN TAPÉ :
//  `abschliessen` comparait le texte au magasin (« Bernd »), le trouvait
//  différent et le traitait comme une saisie :
//    · « Anna » ≠ « Bernd »  → SETZEN « Anna » : l'affectation de B écrasée ;
//    · «  »     ≠ « Bernd »  → LEEREN : l'homme de B retiré de sa Schicht
//      (avec sa ligne au Verlauf et son avis de retrait).
//  Personne n'a rien décidé, et le plan a changé.
//
//  LA RÈGLE. Le champ sait ce qu'il a adopté ou émis en dernier (`gesehen`,
//  la `letzteEmission` du composant). Un texte encore ÉGAL à ce repère n'est
//  pas une saisie : rien ne s'écrit, et le composant adopte la valeur du
//  magasin au blur. Le même repère éteint la seconde écriture d'Entrée puis
//  blur avant le retour de l'écho.
//
//  Fixtures inventées, aucune donnée de personne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { wahlSchritt, WAHL_LEER, WIRKUNG } from "../namenKern.js";

const eintraege = [
  { wert: "Anna Beispiel", name: "Anna Beispiel", maId: "a" },
  { wert: "Bernd Muster", name: "Bernd Muster", maId: "b" },
];
const GESTEN = [{ art: "blur" }, { art: "taste", taste: "Tab" }, { art: "taste", taste: "Enter" }];

describe("un champ que personne n'a touché n'écrase pas la saisie d'un collègue", () => {
  for (const geste of GESTEN) {
    const nom = `${geste.art}${geste.taste ? " " + geste.taste : ""}`;
    it(`${nom} : « Anna » intacte à l'écran, « Bernd » arrivé entre-temps → rien ne s'écrit`, () => {
      const r = wahlSchritt({ ...WAHL_LEER, text: "Anna Beispiel" }, geste,
        { eintraege, aktuell: "Bernd Muster", gesehen: "Anna Beispiel" });
      expect(r.wirkung.art).toBe(WIRKUNG.KEINE);
      expect(r.zustand.offen).toBe(false);
      expect(r.zustand.refus).toBe("");
    });
    it(`${nom} : cellule vide intacte, « Bernd » arrivé entre-temps → l'homme n'est pas retiré`, () => {
      const r = wahlSchritt({ ...WAHL_LEER, text: "" }, geste,
        { eintraege, aktuell: "Bernd Muster", gesehen: "" });
      expect(r.wirkung.art).toBe(WIRKUNG.KEINE);
    });
  }

  it("Entrée a posé « Anna », l'écho n'est pas revenu : le blur ne la pose pas une seconde fois", () => {
    const r = wahlSchritt({ ...WAHL_LEER, text: "Anna Beispiel" }, { art: "blur" },
      { eintraege, aktuell: "", gesehen: "Anna Beispiel" });
    expect(r.wirkung.art).toBe(WIRKUNG.KEINE);
  });

  it("ce qui est TAPÉ reste une saisie : « Anna » écrite par-dessus « Bernd » se pose", () => {
    const r = wahlSchritt({ ...WAHL_LEER, text: "Anna Beispiel" }, { art: "blur" },
      { eintraege, aktuell: "Bernd Muster", gesehen: "Bernd Muster" });
    expect(r.wirkung).toMatchObject({ art: WIRKUNG.SETZEN, wert: "Anna Beispiel", maId: "a" });
  });

  it("vider ce qu'on voyait reste un geste : « Bernd » effacé à la main se retire", () => {
    const r = wahlSchritt({ ...WAHL_LEER, text: "" }, { art: "blur" },
      { eintraege, aktuell: "Bernd Muster", gesehen: "Bernd Muster" });
    expect(r.wirkung.art).toBe(WIRKUNG.LEEREN);
  });

  it("sans repère (appelant ancien), la conduite d'avant ne bouge pas", () => {
    const r = wahlSchritt({ ...WAHL_LEER, text: "Anna Beispiel" }, { art: "blur" },
      { eintraege, aktuell: "Bernd Muster" });
    expect(r.wirkung.art).toBe(WIRKUNG.SETZEN);
  });

  it("le composant passe son repère à la machine (letzteEmission → gesehen)", () => {
    const src = readFileSync(new URL("../components/NamensWahl.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/wahlSchritt\(z, geste, \{ \.\.\.ctx, gesehen: letzteEmission\.current \}\)/);
  });
});
