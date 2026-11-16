// l-revue-c 11.11 (revue en profondeur) — lnwMaterial.js:708 `mengeUnterschreitung` : l'écart « fehlt » s'arrondissait
// au CENTIÈME alors que les quantités se lisent et s'additionnent au MILLIÈME (N1/N2, `zahlSchreiben`, `sollText`) :
// 5,625 m³ commandés, 5,5 confirmés → « fehlt 0,13 » au lieu de 0,125. Rouge avant, vert après.
import { describe, it, expect } from "vitest";
import { mengeUnterschreitung } from "../../lib/lnwMaterial.js";

describe("mengeUnterschreitung · l'écart au millième", () => {
  it("5,625 − 5,5 = 0,125 (pas 0,13)", () => expect(mengeUnterschreitung("5,625", "5,5").fehlt).toBe(0.125));
  it("pas de bruit binaire : 0,3 − 0,1 = 0,2 ; entiers inchangés", () => {
    expect(mengeUnterschreitung(0.3, 0.1).fehlt).toBe(0.2);
    expect(mengeUnterschreitung(4, 0).fehlt).toBe(4);
    expect(mengeUnterschreitung(4, 4)).toBe(null);
  });
});
