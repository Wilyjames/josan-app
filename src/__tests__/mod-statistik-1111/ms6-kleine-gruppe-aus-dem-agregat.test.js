// mod-statistik 6 (11.11.2026) — « KLEINE GRUPPE » VAUT AUSSI POUR LE PROFIL SANS TAUX.
// Décision C7 du propriétaire : moins de trois personnes sur un chantier et un Lohn > 0 → la ligne porte
// l'avertissement (la somme trahit le gain d'un seul). Le drapeau était jugé dans `rentabilitaetJeBaustelle`,
// quand le Lohn du profil sans taux vaut encore 0 ; `mitLohnkosten` posait ensuite le vrai Lohn sans le rejuger :
// l'avertissement manquait justement à celui qui lit la somme. Données inventées.
import { describe, it, expect } from "vitest";
import { rentabilitaetJeBaustelle } from "../../modules/statistik/logic.js";
import { mitLohnkosten } from "../../modules/statistik/lohnkosten.js";

const e = (id, name, baustelle, tag) => ({ id, name, baustelle, wi: 0, tag, date: new Date(2026, 9, 5 + tag), net: 480, wirk: { zaehlt: true } });
const EINS = [e("a", "P-MS6-Ada", "BAU-KLEIN", 0), e("b", "P-MS6-Ada", "BAU-KLEIN", 1), e("c", "P-MS6-Ben", "BAU-KLEIN", 0),
  e("d", "P-MS6-Ada", "BAU-GROSS", 2), e("f", "P-MS6-Ben", "BAU-GROSS", 2), e("g", "P-MS6-Cem", "BAU-GROSS", 2)];
const mitSaetzen = { a: 160, b: 160, c: 144, d: 160, f: 144, g: 136 };
const rechne = (lohnBy) => rentabilitaetJeBaustelle({ einsaetze: EINS, lohnBy, periode: "monat", ankerIso: new Date(2026, 9, 15), sortBy: "name" });

describe("mod-statistik 6 · kleineGruppe après l'agrégat", () => {
  it("avec les taux : le chantier à deux personnes porte l'avertissement, celui à trois non", () => {
    const z = rechne(mitSaetzen).zeilen;
    expect(z.map((r) => [r.baustelle, r.kleineGruppe])).toEqual([["BAU-GROSS", false], ["BAU-KLEIN", true]]);
  });
  it("sans taux, par l'agrégat déposé : le MÊME avertissement", () => {
    const ohne = rechne({ a: 0, b: 0, c: 0, d: 0, f: 0, g: 0 });
    expect(ohne.zeilen.every((r) => r.kleineGruppe === false)).toBe(true);   // Lohn 0 : rien à trahir
    const { res } = mitLohnkosten(ohne, { "BAU-KLEIN": 46400, "BAU-GROSS": 44000 });
    expect(res.zeilen.map((r) => [r.baustelle, r.lohn, r.kleineGruppe]))
      .toEqual([["BAU-GROSS", 440, false], ["BAU-KLEIN", 464, true]]);     // ROUGE avant : false
  });
});
