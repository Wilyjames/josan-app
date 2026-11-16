// ============================================================
//  MOD-NAVIGATION 11.11.2026 · N2 — UN COMPTEUR ILLISIBLE N'EST PAS UN ZÉRO.
//
//  `pastille` tenait déjà « null n'est pas 0 ». Mais un `wert` qui n'est pas
//  un nombre lisible (NaN d'une division, Infinity, texte, objet) passait par
//  `Math.floor` → NaN → « pas > 0 » → AUCUNE pastille et `unbekannt:false` :
//  exactement « rien n'attend », le faux vert que ce fichier refuse.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { pastille } from "../zaehler.js";
import SchirmKopf from "../components/SchirmKopf.jsx";

describe("N2 — pastille : l'illisible se DIT, il ne se peint pas en zéro", () => {
  for (const [nom, wert] of [["NaN", NaN], ["Infinity", Infinity], ["-Infinity", -Infinity], ["un texte", "abc"], ["un objet", {}], ["un tableau", [3]], ["un booléen", true]]) {
    it(`${nom} → inconnu, sans pastille, motif dans le titre`, () => {
      expect(pastille({ wert })).toEqual({ zeigen: false, text: "", titel: "nicht gemessen", unbekannt: true });
    });
  }
  it("le motif donné avec le chiffre illisible est gardé", () => {
    expect(pastille({ wert: NaN, grund: "Die Entscheidungsliste konnte nicht gelesen werden." }).titel)
      .toBe("Die Entscheidungsliste konnte nicht gelesen werden.");
  });
  it("les chiffres lisibles ne changent pas : 0, négatif, 5, 5.9, 99, 100, « 7 », « 5,5 »", () => {
    expect(pastille({ wert: 0 })).toEqual({ zeigen: false, text: "", titel: "", unbekannt: false });
    expect(pastille({ wert: -3 })).toEqual({ zeigen: false, text: "", titel: "", unbekannt: false });
    expect(pastille({ wert: 5 })).toEqual({ zeigen: true, text: "5", titel: "5", unbekannt: false });
    expect(pastille({ wert: 5.9 }).text).toBe("5");
    expect(pastille({ wert: 99 }).text).toBe("99");
    expect(pastille({ wert: 100 })).toEqual({ zeigen: true, text: "99+", titel: "100", unbekannt: false });
    expect(pastille({ wert: "7" }).text).toBe("7");
    expect(pastille({ wert: "5,5" }).text).toBe("5");
  });
  it("null, undefined et l'absence de compteur restent inconnus", () => {
    for (const c of [{ wert: null }, { wert: undefined }, null, undefined, "x"]) expect(pastille(c).unbekannt).toBe(true);
  });
  it("à l'écran : l'en-tête dit « nicht gemessen » pour un NaN, et ne peint aucun chiffre", () => {
    const html = renderToStaticMarkup(h(SchirmKopf, { titel: "Anträge", zaehler: { wert: NaN } }));
    expect(html).toContain("nicht gemessen");
    expect(html).toContain('data-anker="schale-schirm-zaehler-unbekannt"');
    expect(html).not.toContain('data-anker="schale-schirm-zaehler"');
  });
});
