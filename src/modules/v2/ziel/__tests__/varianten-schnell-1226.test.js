// JUMEAU-3, 26.12.2026 : une grande semaine (cinq postes ouverts, une centaine de personnes possibles pour chacun) donne plus de 300 000 solutions. `Math.max(...liste)` levait
// au bout de 14 s, et le jumeau restait « nicht gelesen ». L'égalité avec l'ancien calcul sur de petites semaines : praeferenz-rang-1219 et praeferenzen-1220 (témoin figé).
import { describe, it, expect } from "vitest";
import { zielSuche } from "../varianten.js";
import { alleLoesungen } from "../suche.js";

const T0 = 29_570_000, seg = { von: T0, bis: T0 + 480 };
const welt = (leute, offen) => {
  const engagements = Array.from({ length: offen }, (_, i) => ({ engagementId: `E${i}`, baustelle: `B${i}`, segment: seg, posten: [{ funktion: "SI", anzahl: 1 }] }));
  const ressourcen = Array.from({ length: leute }, (_, i) => ({ typ: "person", id: `P${String(i).padStart(3, "0")}`, verfuegbar: [{ von: T0 - 1e6, bis: T0 + 1e6 }], eigenschaften: { funktionen: ["SI"], bestaetigt: true } }));
  return { engagements, ressourcen, bestehend: [], quellen: {} };
};
const alle = (n) => Array.from({ length: n }, (_, i) => `E${i}`);

describe("grande semaine", () => {
  it("cinq postes ouverts, 111 personnes : une réponse, tous les postes tenus, le compte des solutions vu en entier", () => {
    const r = zielSuche({ id: "m", geschuetzt: [], ziel: { neue: alle(5) } }, welt(111, 5), { analyse: false });
    expect(r.geprueft).toBeGreaterThan(130000);
    expect(r.sparsam.abgedeckt).toEqual(alle(5));
    expect(r.sparsam.zuteilungen.map((z) => z.ressourceId)).toEqual(["P000", "P001", "P002", "P003", "P004"]);   // la première dans l'ordre 8.2 : aucune autre raison de choisir
    expect(r.vollstaendig).toBe(false);                      // 111 × 110 × 109 … : la borne coupe, et c'est dit
  }, 60000);
  it("`nurZahl` compte exactement ce que la recherche bâtirait, avec la même borne", () => {
    const w = welt(10, 3);
    for (const limit of [5, 719, 720, 721, 20000]) {
      const a = alleLoesungen(w.engagements, w.ressourcen, { limit }), b = alleLoesungen(w.engagements, w.ressourcen, { limit, nurZahl: true });
      expect([b.anzahl, b.vollstaendig, b.loesungen.length]).toEqual([a.loesungen.length, a.vollstaendig, 0]);
    }
  });
  it("une promesse violée garde son motif, la meilleure couverture est celle retenue", () => {
    const e = (id, h) => ({ engagementId: id, baustelle: id, segment: { von: seg.von + h * 60, bis: seg.bis + h * 60 }, posten: [{ funktion: "SI", anzahl: 1 }] });
    const w = { ...welt(1, 0), engagements: [e("A", 0), e("B", 2), e("C", 9)] };
    const r = zielSuche({ id: "m", geschuetzt: ["A"], ziel: { neue: ["B", "C"] } }, w, { analyse: false });
    expect(r.sparsam.abgedeckt).toEqual(["A", "C"]);
    expect(r.abgelehnt.filter((x) => x.art === "zusage_verletzt").map((x) => x.abgedeckt.join())).toEqual(["B", "C"]);
  });
});
