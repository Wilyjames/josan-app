// ============================================================
//  BA-05 F-04 (NON COUVERT n°12 de M2.audit-flotte) — UNE FREIGABE NE PORTE
//  PAS DEUX FOIS LE MÊME JOUR. `fahrtenFreigabeFehler` vérifiait chaque ligne
//  seule : [{ jour 1, 2 Wege }, { jour 1, 2 Wege }] passait pour une demande
//  d'UN jour à 2 trajets — 4 trajets payés (texte « 2 Fahrten » faux). Le
//  dépôt (`fahrtenEinreichenFehler`) refuse déjà le doublon ; la Freigabe dit
//  la même chose.
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrtenFreigabeFehler } from "../logic.js";

const A = { id: "a1", schichtId: "09.11-15.11.26_0_1_0", fahrten: [{ schichtId: "09.11-15.11.26_0_1_0", wege: 2 }, { schichtId: "09.11-15.11.26_0_2_0", wege: 1 }] };

describe("BA-05 F-04 · Freigabe : pas deux fois le même jour", () => {
  it("le même jour deux fois est refusé", () => {
    expect(fahrtenFreigabeFehler(A, [{ schichtId: "09.11-15.11.26_0_1_0", wege: 2 }, { schichtId: "09.11-15.11.26_0_1_0", wege: 2 }]))
      .toBe("Freigegebene Fahrten: jeder Tag nur einmal.");
  });
  it("deux jours distincts passent (garde de l'existant)", () => {
    expect(fahrtenFreigabeFehler(A, [{ schichtId: "09.11-15.11.26_0_1_0", wege: 2 }, { schichtId: "09.11-15.11.26_0_2_0", wege: 1 }])).toBeNull();
  });
});
