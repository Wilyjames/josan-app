// BUGS-947 / L03 — S085-1 : UNE PERSONNE NE COMPTE QU UNE FOIS PAR FONCTION.
//
// `sollAbgleich` additionnait `funktion` ET `zweitfunktion` sans les
// dedoublonner. Quand les deux portent le MEME code — saisie en double, ligne
// recopiee —, la personne comptait pour DEUX. Sur un Soll de 2 × 100 SI, un
// seul homme a « 100 SI / 100 SI » rendait [] : la Schicht se lisait complete
// et le deuxieme homme manquant ne se signalait plus nulle part.
import { describe, it, expect } from "vitest";
import { sollAbgleich, sollNormalisieren, sollText } from "../../../lib/sollBesetzung.js";

const zeile = (funktion, zweitfunktion, gemeldet) => ({
  perDay: [{ funktion, zweitfunktion, gemeldet, abgerechnet: "", auto: "" }],
});

describe("S085-1 — la meme fonction deux fois sur une personne ne la double pas", () => {
  it("un homme a « 100 SI / 100 SI » ne remplit pas un Soll de deux", () => {
    const b = { soll: [{ funktion: "100 SI", anzahl: 2 }], pers: [zeile("100 SI", "100 SI", "P-Anna Muster")] };
    expect(sollAbgleich(b, 0)).toEqual([{ funktion: "100 SI", soll: 2, ist: 1, fehlt: 1 }]);
  });

  it("deux hommes a « 100 SI » le remplissent", () => {
    const b = {
      soll: [{ funktion: "100 SI", anzahl: 2 }],
      pers: [zeile("100 SI", "", "P-Anna Muster"), zeile("100 SI", "", "P-Bert Beispiel")],
    };
    expect(sollAbgleich(b, 0)).toEqual([]);
  });

  it("DEUX fonctions DIFFERENTES comptent toujours chacune pour une", () => {
    const b = {
      soll: [{ funktion: "150 SA", anzahl: 1 }, { funktion: "250 BAE", anzahl: 1 }],
      pers: [zeile("150 SA", "250 BAE", "P-Anna Muster")],
    };
    expect(sollAbgleich(b, 0)).toEqual([]);
  });

  it("une personne sans nom ne compte pas, comme avant", () => {
    const b = { soll: [{ funktion: "100 SI", anzahl: 1 }], pers: [zeile("100 SI", "100 SI", "")] };
    expect(sollAbgleich(b, 0)).toEqual([{ funktion: "100 SI", soll: 1, ist: 0, fehlt: 1 }]);
  });

  it("le reste du module ne bouge pas", () => {
    expect(sollNormalisieren([{ funktion: "150 SA", anzahl: 1 }, { funktion: "150 SA", anzahl: 2 }]))
      .toEqual([{ funktion: "150 SA", anzahl: 3 }]);
    expect(sollText([{ funktion: "150 SA", anzahl: 1 }, { funktion: "100 SI", anzahl: 2 }]))
      .toBe("1 × 150 SA, 2 × 100 SI");
  });
});
