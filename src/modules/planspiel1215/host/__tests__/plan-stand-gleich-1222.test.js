// PLAN 1222 · le même état rend le même objet : sinon la ville refait la semaine entière à chaque étiquette (3 s par peinture).
import { describe, it, expect } from "vitest";
import { standSammeln } from "../plan1222/register.js";

describe("standSammeln : même contenu, même objet", () => {
  const app = {}, schichten = [{ id: "a" }]; let menge = 4;
  const teile = [{ stand: () => ({ schichten }) }, { stand: () => ({ menge }) }];
  it("deux appels sans changement rendent le même objet", () => { expect(standSammeln(app, teile)).toBe(standSammeln(app, teile)); });
  it("un changement rend un nouvel objet avec la nouvelle valeur", () => {
    const vor = standSammeln(app, teile); menge = 5; const nach = standSammeln(app, teile);
    expect(nach).not.toBe(vor); expect(nach.menge).toBe(5); expect(vor.menge).toBe(4);
  });
  it("une valeur retirée ou une autre app ne reçoit pas l'ancien objet", () => {
    const vor = standSammeln(app, teile);
    expect(standSammeln(app, teile.slice(0, 1))).toEqual({ schichten }); expect(standSammeln({}, teile)).not.toBe(vor);
  });
  it("rien à dire reste null", () => { expect(standSammeln(app, [])).toBe(null); expect(standSammeln(null, teile)).toEqual({ schichten, menge: 5 }); });
});
