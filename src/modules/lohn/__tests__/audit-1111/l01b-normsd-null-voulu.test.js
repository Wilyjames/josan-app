// AUDIT-1111 (material.md:182, ancien BUGS-947 A.2/L192-193) — `lib/lohn.js` normSd : « || » niait un 0 voulu
// (istToleranz, urlaubTage, zielStunden, verbrauch, preis). Déjà corrigé en prod (`??`, 5ee6af19e) : banc de GARDE.
// DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { normSd } from "../../../../lib/lohn.js";
describe("normSd · un 0 voulu reste 0 (?? et non ||)", () => {
  it("0 saisi → 0", () => {
    const n = normSd({ istToleranz: 0, urlaubTage: 0, zielStunden: 0, verbrauch: 0, preis: 0 });
    expect([n.istToleranz, n.urlaubTage, n.zielStunden, n.verbrauch, n.preis]).toEqual([0, 0, 0, 0, 0]);
  });
  it("absent → défauts de la maison", () => {
    const n = normSd({});
    expect([n.istToleranz, n.urlaubTage, n.zielStunden, n.verbrauch, n.preis]).toEqual([15, 25, 40, 8, 2]);
  });
});
