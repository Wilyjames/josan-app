// ============================================================
//  C2-SICHT-MA-HORS-V2 (lot I156) — le correctif `ma:sicht_nur_ich_1219` (src/modules/maHeute/nurIch1219.js), banc pur.
//  AUS : chaque fonction rend son entrée (même référence). AN : une ligne n'est retirée que si elle ET le compte portent un
//  id, et qu'ils diffèrent (règle M8) ; une ligne sans id n'est jamais retirée ; sans id du compte, rien ne change.
// ============================================================
import { describe, it, expect } from "vitest";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { NUR_ICH_SCHALTER, nurIchAn, fremdeId, eigeneEinsaetze, eigeneUnterkuenfte, eigeneFahrgemeinschaften, fremderEinsatz, ficheDesEinsatzes } from "../../src/modules/maHeute/nurIch1219.js";

const ICH = "ma-selbst-11", HOM = "ma-homonym-33";
const E = [{ id: "e1", name: "Anna Selbst", maId: ICH }, { id: "e2", name: "Anna Selbst", maId: HOM }, { id: "e3", name: "Anna Selbst", maId: "" }];
const UK = [{ id: "u1", belegungen: [{ maId: HOM, name: "Anna Selbst" }, { maId: "", name: "Anna Selbst" }] }, { id: "u2", belegungen: [{ maId: ICH, name: "Anna Selbst" }] }];
const FG = [{ id: "f1", fahrer: { maId: "x", name: "Bruno Fremd" }, mitfahrer: [{ maId: HOM, name: "Anna Selbst" }] },
  { id: "f2", fahrer: { maId: ICH, name: "Anna Selbst" }, mitfahrer: [] }, { id: "f3", fahrer: { name: "Carl" }, mitfahrer: [{ name: "Anna Selbst" }] }];

describe("I156 · ma:sicht_nur_ich_1219", () => {
  it("la clé : AUS sans carte, AN seulement si « an »", () => {
    schalterLeserSetzen(() => ({}));
    expect(nurIchAn()).toBe(false);
    schalterLeserSetzen(() => ({ [NUR_ICH_SCHALTER]: "an" }));
    expect(nurIchAn()).toBe(true);
    schalterLeserSetzen(() => ({}));
  });
  it("AUS : même référence, partout", () => {
    expect(eigeneEinsaetze(E, ICH, false)).toBe(E);
    expect(eigeneUnterkuenfte(UK, ICH, false)).toBe(UK);
    expect(eigeneFahrgemeinschaften(FG, ICH, "Anna Selbst", false)).toBe(FG);
  });
  it("AN : l'id décide quand les deux en portent ; une ligne sans id reste ; sans id du compte, rien ne change", () => {
    expect(fremdeId(HOM, ICH)).toBe(true); expect(fremdeId("", ICH)).toBe(false); expect(fremdeId(HOM, "")).toBe(false);
    expect(eigeneEinsaetze(E, ICH, true).map((e) => e.id)).toEqual(["e1", "e3"]);
    expect(eigeneEinsaetze(E, "", true)).toBe(E);
    expect(eigeneEinsaetze([E[0]], ICH, true)).toEqual([E[0]]);
    const uk = eigeneUnterkuenfte(UK, ICH, true);
    expect(uk[0].belegungen).toEqual([{ maId: "", name: "Anna Selbst" }]);
    expect(uk[1]).toBe(UK[1]);
    expect(eigeneFahrgemeinschaften(FG, ICH, "Anna Selbst", true).map((f) => f.id)).toEqual(["f2", "f3"]);
  });
  it("Tank (useMeineSchichten, planFahrten) : AUS la règle d'avant (id OU nom), AN l'id seul quand la case en porte un", () => {
    const MA = [{ id: ICH, name: "Anna Selbst" }];
    expect(fremderEinsatz(E[1], ICH, false)).toBe(false);
    expect(fremderEinsatz(E[1], ICH, true)).toBe(true);
    expect(fremderEinsatz(E[2], ICH, true)).toBe(false);
    expect(fremderEinsatz(E[1], "", true)).toBe(false);
    expect(ficheDesEinsatzes(MA, E[1], false)).toBe(MA[0]);    // AUS : l'homonyme est rattaché à Anna par le nom (la fuite)
    expect(ficheDesEinsatzes(MA, E[1], true)).toBe(null);      // AN : personne
    expect(ficheDesEinsatzes(MA, E[0], true)).toBe(MA[0]);
    expect(ficheDesEinsatzes(MA, E[2], true)).toBe(MA[0]);     // case sans id : le nom, comme avant
  });
});
