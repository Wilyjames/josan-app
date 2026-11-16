// LENTEUR 06.11 · point 5a — « Plan senden » remplace l'envoi non lu de la même semaine (lib/planMitteilung.js).
import { describe, it, expect } from "vitest";
import { planMitteilungenEinfuegen, ersetzbar } from "../../lib/planMitteilung.js";

const m = (o) => ({ id: o.id, maId: "ma-1", name: "X", from: "dispo", topic: "allgemein", text: "Plan " + o.id, ts: "2026-11-06T08:00:00Z", rd: true, rm: false, planTag: "2026-11-02", ...o });

describe("lenteur · 5a · Plan senden remplace au lieu d'empiler", () => {
  it("le 2e envoi de la même semaine, non lu par le MA, remplace le 1er ; le 1er est rendu pour l'archive", () => {
    const r = planMitteilungenEinfuegen([m({ id: "a" })], [m({ id: "b" })]);
    expect(r.liste.map((x) => x.id)).toEqual(["b"]);
    expect(r.ersetzt.map((x) => x.id)).toEqual(["a"]);
  });
  it("10 envois de suite → 1 message, 9 à l'archive (la croissance s'arrête)", () => {
    let liste = []; const archiv = [];
    for (let i = 0; i < 10; i++) { const r = planMitteilungenEinfuegen(liste, [m({ id: "e" + i })]); liste = r.liste; archiv.push(...r.ersetzt); }
    expect(liste.map((x) => x.id)).toEqual(["e9"]); expect(archiv.length).toBe(9);
  });
  it("déjà LU par le MA (rm) → gardé", () => {
    const r = planMitteilungenEinfuegen([m({ id: "a", rm: true })], [m({ id: "b" })]);
    expect(r.liste.map((x) => x.id)).toEqual(["a", "b"]); expect(r.ersetzt).toEqual([]);
  });
  it("autre MA, autre semaine, autre expéditeur, ou ancien message sans planTag → gardé", () => {
    const alt = [m({ id: "a", maId: "ma-2" }), m({ id: "b", planTag: "2026-11-09" }), m({ id: "c", from: "ma" }), m({ id: "d", planTag: undefined }), { id: "e", maId: "ma-1", from: "dispo", rm: false }];
    const r = planMitteilungenEinfuegen(alt, [m({ id: "n" })]);
    expect(r.liste.map((x) => x.id)).toEqual(["a", "b", "c", "d", "e", "n"]); expect(r.ersetzt).toEqual([]);
  });
  it("un envoi pour plusieurs MA ne remplace que chez chacun", () => {
    const alt = [m({ id: "a1", maId: "ma-1" }), m({ id: "a2", maId: "ma-2", rm: true }), m({ id: "a3", maId: "ma-3" })];
    const r = planMitteilungenEinfuegen(alt, [m({ id: "n1", maId: "ma-1" }), m({ id: "n2", maId: "ma-2" })]);
    expect(r.liste.map((x) => x.id)).toEqual(["a2", "a3", "n1", "n2"]); expect(r.ersetzt.map((x) => x.id)).toEqual(["a1"]);
  });
  it("entrées vides ou nulles : rien ne casse, l'ordre est gardé", () => {
    expect(planMitteilungenEinfuegen(null, null)).toEqual({ liste: [], ersetzt: [] });
    expect(planMitteilungenEinfuegen([null, m({ id: "a" })], [m({ id: "b", maId: "ma-9" })]).liste.map((x) => x && x.id)).toEqual([null, "a", "b"]);
    expect(ersetzbar(null, m({ id: "b" }))).toBe(false);
  });
  it("maId comparé comme texte ; même id jamais remplacé par lui-même", () => {
    expect(ersetzbar(m({ id: "a", maId: 7 }), m({ id: "b", maId: "7" }))).toBe(true);
    expect(ersetzbar(m({ id: "a" }), m({ id: "a" }))).toBe(false);
  });
});
