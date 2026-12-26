// À critères égaux : points à confirmer, prix connu des deux côtés, personnes, trajets. Puis seulement « gleichwertig ».
import { describe, it, expect } from "vitest";
import { gleichstandOrdnen } from "../kombination.js";

const o = (id, m, v = [0, 0]) => ({ id, v, i: 0, m: { punkte: 0, ct: null, personen: 1, fahrten: 1, ...m } });
const folge = (...l) => gleichstandOrdnen(l.map((x, i) => ({ ...x, i }))).map((x) => x.id).join("");

describe("l'ordre à égalité", () => {
  it("les critères d'abord : ni le prix ni les points ne passent avant eux", () => {
    expect(folge(o("A", { punkte: 0, ct: 1 }, [0, 5]), o("B", { punkte: 9, ct: 99999 }, [0, 4]))).toBe("BA");
  });
  it("moins de points passe avant moins cher", () => {
    expect(folge(o("A", { punkte: 2, ct: 9500 }), o("B", { punkte: 1, ct: 19000 }))).toBe("BA");
  });
  it("190 € et 95 € : 95 € d'abord, même avec plus de personnes", () => {
    expect(folge(o("A", { ct: 19000, personen: 1 }), o("B", { ct: 9500, personen: 2 }))).toBe("BA");
  });
  it("un prix inconnu ne compare rien et ne vaut jamais 0 : ce sont les personnes, puis les trajets", () => {
    expect(folge(o("A", { ct: 9500, personen: 2 }), o("B", { ct: null, personen: 1 }))).toBe("BA");
    expect(folge(o("A", { ct: null, personen: 2 }), o("B", { ct: 9500, personen: 1 }))).toBe("BA");
    expect(folge(o("A", { fahrten: 3 }), o("B", { fahrten: 1 }))).toBe("BA");
  });
  it("trois options dont une sans prix : les deux prix connus restent toujours rangés", () => {
    for (const p of [1, 2, 3]) { const f = folge(o("A", { ct: 19000, personen: 1 }), o("N", { ct: null, personen: p }), o("B", { ct: 9500, personen: 3 })); expect(f.indexOf("B")).toBeLessThan(f.indexOf("A")); }
  });
  it("tout égal : l'ordre d'avant reste", () => { expect(folge(o("A", {}), o("B", {}), o("C", {}))).toBe("ABC"); });
});
