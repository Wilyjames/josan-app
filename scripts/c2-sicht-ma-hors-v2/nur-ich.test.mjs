// ============================================================
//  C2-SICHT-MA-HORS-V2 (lot I156) — le correctif `ma:sicht_nur_ich_1219` (src/modules/maHeute/nurIch1219.js), banc pur.
//  AUS : chaque fonction rend son entrée (même référence). AN (décision C1 19.12, repris par I157c) : une ligne n'est au compte
//  que si elle porte un id ET que c'est celui du compte ; une ligne SANS id n'est jamais lue par le nom (exclue) ; sans id du
//  compte, rien ne lui est attribué. `ficheDesEinsatzes` (planFahrten, aussi au bureau) garde le nom pour une case sans id.
// ============================================================
import { describe, it, expect } from "vitest";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { NUR_ICH_SCHALTER, nurIchAn, fremdeId, eigeneEinsaetze, eigeneUnterkuenfte, eigeneFahrgemeinschaften, fremderEinsatz, ficheDesEinsatzes, meineId, eigenesFahrzeug } from "../../src/modules/maHeute/nurIch1219.js";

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
  it("AN : l'id seul ; une ligne sans id est exclue ; sans id du compte, rien", () => {
    expect(meineId(ICH, ICH)).toBe(true); expect(meineId("", ICH)).toBe(false); expect(meineId(ICH, "")).toBe(false); expect(meineId(HOM, ICH)).toBe(false);
    expect(fremdeId(HOM, ICH)).toBe(true); expect(fremdeId("", ICH)).toBe(true); expect(fremdeId(HOM, "")).toBe(true);
    expect(eigeneEinsaetze(E, ICH, true).map((e) => e.id)).toEqual(["e1"]);
    expect(eigeneEinsaetze(E, "", true)).toEqual([]);
    const nur = [E[0]]; expect(eigeneEinsaetze(nur, ICH, true)).toBe(nur);
    expect(eigeneEinsaetze([{ id: "a1", mitarbeiterId: ICH }, { id: "a2", name: "Anna Selbst" }], ICH, true, (a) => a.maId || a.mitarbeiterId).map((a) => a.id)).toEqual(["a1"]);
    const uk = eigeneUnterkuenfte(UK, ICH, true);
    expect(uk[0].belegungen).toEqual([]);
    expect(uk[1]).toBe(UK[1]);
    expect(eigeneUnterkuenfte(UK, "", true).every((u) => u.belegungen.length === 0)).toBe(true);
    expect(eigeneFahrgemeinschaften(FG, ICH, "Anna Selbst", true).map((f) => f.id)).toEqual(["f2"]);
    expect(eigeneFahrgemeinschaften(FG, "", "Anna Selbst", true)).toEqual([]);
  });
  it("Dein Stand, véhicule (I157c) : AN, ni le protocole sans id, ni celui d'un autre ; l'attribution par id reste", () => {
    const zu = { fahrzeug: { kennzeichen: "B-AS 11" }, grund: "zugeordnet", protokoll: null };
    const pOhne = { fahrzeug: { kennzeichen: "B-HO 33" }, grund: "uebernahme", protokoll: { maId: "", maName: "Anna Selbst" } };
    const pIch = { fahrzeug: { kennzeichen: "B-AS 12" }, grund: "uebernahme", protokoll: { maId: ICH } };
    expect(eigenesFahrzeug(pOhne, ICH, false)).toBe(pOhne);
    expect(eigenesFahrzeug(pOhne, ICH, true)).toBe(null);
    expect(eigenesFahrzeug({ ...pOhne, protokoll: { maId: HOM } }, ICH, true)).toBe(null);
    expect(eigenesFahrzeug(pIch, ICH, true)).toBe(pIch);
    expect(eigenesFahrzeug(zu, ICH, true)).toBe(zu);
    expect(eigenesFahrzeug(zu, "", true)).toBe(null);
    expect(eigenesFahrzeug(null, ICH, true)).toBe(null);
  });
  it("Tank (useMeineSchichten, planFahrten) : AUS la règle d'avant (id OU nom) ; AN la Schicht proposée est à l'id seul", () => {
    const MA = [{ id: ICH, name: "Anna Selbst" }];
    expect(fremderEinsatz(E[1], ICH, false)).toBe(false);
    expect(fremderEinsatz(E[1], ICH, true)).toBe(true);
    expect(fremderEinsatz(E[2], ICH, true)).toBe(true);     // case sans id : plus proposée (jamais le nom)
    expect(fremderEinsatz(E[0], ICH, true)).toBe(false);
    expect(fremderEinsatz(E[0], "", true)).toBe(true);
    expect(ficheDesEinsatzes(MA, E[1], false)).toBe(MA[0]);    // AUS : l'homonyme est rattaché à Anna par le nom (la fuite)
    expect(ficheDesEinsatzes(MA, E[1], true)).toBe(null);      // AN : personne
    expect(ficheDesEinsatzes(MA, E[0], true)).toBe(MA[0]);
    expect(ficheDesEinsatzes(MA, E[2], true)).toBe(MA[0]);     // case sans id : le nom (planFahrten sert aussi le bureau) ; côté MA, la Schicht n'est plus proposée
  });
});
