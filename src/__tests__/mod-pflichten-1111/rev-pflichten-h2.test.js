// ============================================================
//  REVUE pflichten (11.11.2026) — H2 : un document de « Dokumente & Scheine »
//  qui NOMME ses fonctions (`fuerFunktionen`, règle du 27.10, la même que
//  `scheineFuer` de lib/planungsAssistent.js) couvre l'obligation de titre de
//  cette fonction, même si son nom ne porte aucun mot-clé du catalogue.
//  Avant : `passt` ne lisait que le nom → « Manquant » sur un homme que la
//  porte du planning tient pour qualifié. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { deckungVon, pflichtenFuer, PFLICHT_ART, DECKUNG } from "../../lib/pflichten/index.js";
import { FUNKTION_SCHEIN } from "../../lib/planungsAssistent.js";
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";

const code = Object.keys(FUNKTION_SCHEIN).find((c) => FUNKTIONS_KATALOG.some((f) => f.code === c));
const funktion = FUNKTIONS_KATALOG.find((f) => f.code === code);
const jetzt = new Date("2026-10-01T10:00:00Z");
const objekt = { art: "person", id: "ma-muster", name: "Anna Muster" };
const pflicht = () => pflichtenFuer({ objekt, taetigkeit: code, zeitraum: null,
  quellen: { qualis: [] }, arten: [PFLICHT_ART.QUALIFIKATION], jetzt })
  .pflichten.find((p) => p.art === PFLICHT_ART.QUALIFIKATION);

describe("H2 · `passt` lit `fuerFunktionen`", () => {
  it("le monde du banc a une fonction du catalogue qui exige un titre", () => {
    expect(code, "fonction " + (funktion && funktion.code)).toBeTruthy();
    expect(pflicht().nachweisVerlangt.titel.length).toBeGreaterThan(0);
  });
  it("un document au nom neutre, qui nomme la fonction, couvre", () => {
    const d = deckungVon(pflicht(), [{ id: "dok:1", titel: "Nachweis Beispiel", fuerFunktionen: [code],
      gueltigBis: "2027-12-31" }]);
    expect(d.ergebnis).toBe(DECKUNG.GEDECKT);
  });
  it("TÉMOIN : il ne couvre pas une AUTRE fonction", () => {
    const d = deckungVon(pflicht(), [{ id: "dok:1", titel: "Nachweis Beispiel", fuerFunktionen: ["999"],
      gueltigBis: "2027-12-31" }]);
    expect(d.ergebnis).toBe(DECKUNG.FEHLT);
  });
  it("TÉMOIN : échu, il ne couvre pas pour autant", () => {
    const d = deckungVon(pflicht(), [{ id: "dok:1", titel: "Nachweis Beispiel", fuerFunktionen: [code],
      gueltigBis: "2026-01-31" }]);
    expect(d.ergebnis).toBe(DECKUNG.ABGELAUFEN);
  });
  it("TÉMOIN : une obligation sans fonction connue ne se couvre pas par `fuerFunktionen` vide", () => {
    const p = { ...pflicht(), taetigkeit: { funktion: "unbekannt", code: null } };
    expect(deckungVon(p, [{ id: "x", titel: "Nachweis", fuerFunktionen: [""] }]).ergebnis).toBe(DECKUNG.FEHLT);
  });
});
