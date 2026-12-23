// S5-LAGE · 23.12.2026 — les tuiles en haut de la Lage : le nombre qui demande un geste est le grand.
import { describe, expect, it } from "vitest";
import { kachelGeste } from "../../zwillingRegler/leitstandPremium/kachelGeste1223.js";
import { zustandKacheln } from "../../zwillingRegler/leitstand/ausnahmen.js";
import { kachelWorte } from "../../zwillingRegler/premium/kachelHf1214.jsx";

describe("la grande valeur d'une tuile", () => {
  const k = (o) => Object.fromEntries(zustandKacheln(o).map((x) => [x.key, kachelGeste(kachelWorte(x))]));
  it("« 23 offen » en grand, « 296 Fälle insgesamt » en petit ; les deux nombres restent", () => {
    const aus = Array.from({ length: 23 }, (_, i) => ({ regel: `r${i}`, faelle: i ? 1 : 274 })), bed = [1, 2, 3, 153].map((faelle, i) => ({ key: `b${i}`, faelle }));
    const r = k({ aus, bed });
    expect(r.ausnahmen).toMatchObject({ wert: "23 offen" }); expect(r.ausnahmen.fuss).toMatch(/^296 Fälle insgesamt · ohne Stundenangabe/);
    expect(r.bedingungen).toMatchObject({ wert: "4 offen" }); expect(r.bedingungen.fuss).toMatch(/^159 Fälle insgesamt/);
  });
  it("des heures, rien d'ouvert ou pas lu : la tuile reste telle quelle", () => {
    for (const o of [{ aus: [], bed: [] }, { aus: [{ regel: "a", faelle: 2, stunden: 4 }], bed: [{ key: "b", faelle: 1, stunden: 3 }] }, { aus: [{ regel: "a", faelle: 2 }], bed: [], faelleGelesen: false }])
      for (const x of zustandKacheln(o)) expect(kachelGeste(kachelWorte(x))).toEqual(kachelWorte(x));
  });
});
