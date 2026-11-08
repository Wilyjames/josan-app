// 08.11.2026 · KOMM-DESIGN-8 — B12 / T4 : l'Umfrage dans les fils Dispo (240400) — clé du fil, carte, vote, création.
import { describe, it, expect } from "vitest";
import { umfrageFaden, umfrageAnzeige, umfrageWahl, FADEN_GRUPPE } from "../kommServer.js";
import { umfrageGueltig } from "../komm/kommMenue.js";

describe("umfrageFaden : les trois formes du CHECK de 240400", () => {
  it("groupe Dispo, groupe team, DM aux ids triés ; ailleurs rien", () => {
    expect(umfrageFaden({ cur: "team" })).toBe(FADEN_GRUPPE);
    expect(umfrageFaden({ cur: "g:abc", gruppeId: "abc" })).toBe("team:gruppe:abc");
    expect(umfrageFaden({ cur: "dm:x@y", ichId: "bbb", kollegeId: "aaa" })).toBe("dispo:dm:aaa:bbb");
    expect(umfrageFaden({ cur: "dm:x@y", ichId: "bbb" })).toBe("");
    expect(umfrageFaden({ cur: "alle" })).toBe("");
  });
});

describe("umfrageAnzeige", () => {
  it("part des votants, la mienne, fermée", () => {
    const a = umfrageAnzeige({ id: "u", frage: "F?", optionen: ["a", "b", "c"], mehrfach: true, stimmen: [2, 1, 0], meine: [1], waehler: 2, geschlossen: true, eigene: false });
    expect(a.optionen.map((o) => [o.n, o.pct, o.mein])).toEqual([[2, 100, false], [1, 50, true], [0, 0, false]]);
    expect(a.geschlossen).toBe(true);
    expect(umfrageAnzeige(null)).toBe(null);
  });
});

describe("umfrageWahl", () => {
  it("une seule : remplace, ou retire au 2e tap", () => {
    expect(umfrageWahl([], 2, false)).toEqual([2]);
    expect(umfrageWahl([0], 2, false)).toEqual([2]);
    expect(umfrageWahl([2], 2, false)).toEqual([]);
  });
  it("plusieurs : bascule, triées", () => {
    expect(umfrageWahl([2], 0, true)).toEqual([0, 2]);
    expect(umfrageWahl([0, 2], 0, true)).toEqual([2]);
  });
});

describe("umfrageGueltig (dispo_chat_umfrage_anlegen)", () => {
  it("question, 2 à 10 options distinctes", () => {
    expect(umfrageGueltig("F?", ["a", "b", ""])).toBe(true);
    expect(umfrageGueltig("", ["a", "b"])).toBe(false);
    expect(umfrageGueltig("F?", ["a"])).toBe(false);
    expect(umfrageGueltig("F?", ["a", "A"])).toBe(false);
    expect(umfrageGueltig("F?", Array.from({ length: 11 }, (_, i) => "o" + i))).toBe(false);
  });
});
