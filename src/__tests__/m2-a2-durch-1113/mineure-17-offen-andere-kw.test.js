// M2.a2-durch (13.11) — FAUTE-A2-partiels-17 (mineure) : « noch nicht zurück »
// ne comptait que la KW choisie ; une sortie non rendue d'une KW passée
// disparaissait du compteur. Elle se compte maintenant à part (offenAndereKw).
import { describe, it, expect } from "vitest";
import { ausgabeRueckgabe } from "../../modules/gemeinsam/ordnung.js";

const KW44 = { jahr: 2026, kw: 44 };
const AUSGABE = [
  { id: "a1", baustelle: "Nord", datum: "2026-10-27", titel: "Helm", offen: true },
  { id: "a2", baustelle: "Nord", datum: "2026-10-20", titel: "Weste", offen: true },   // KW 43, pas rendue
  { id: "a3", baustelle: "Nord", datum: "2026-10-21", titel: "Lampe", offen: false },
];

describe("FAUTE-A2-partiels-17 · sorties non rendues d'une autre KW", () => {
  it("KW 44 choisie : 1 ici, 1 d'une autre semaine compté à part", () => {
    const r = ausgabeRueckgabe({ ausgabe: AUSGABE }, { kw: KW44 });
    expect(r.ausgabe.offen).toBe(1);
    expect(r.ausgabe.offenAndereKw).toBe(1);
  });
  it("sans KW : tout est déjà là, rien à part", () => {
    const r = ausgabeRueckgabe({ ausgabe: AUSGABE }, {});
    expect(r.ausgabe.offen).toBe(2);
    expect(r.ausgabe.offenAndereKw).toBe(0);
  });
});
