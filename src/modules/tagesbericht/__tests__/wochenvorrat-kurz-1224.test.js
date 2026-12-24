// 24.12.2026 — Wochenvorrat : eine lange Liste drückt « Noch offen » und die Ziele nicht mehr aus der Seite.
import { describe, it, expect } from "vitest";
import { vorn } from "../vorratKurz1224.js";
const f = (n, schwere) => ({ id: `f${n}`, schwere });

describe("Wochenvorrat : die schwersten zuerst, der Rest auf einen Klick", () => {
  it("bis fünf Zeilen : dieselbe Liste, dieselbe Reihenfolge", () => {
    const l = [f(1, "info"), f(2, "rot"), f(3, "orange")];
    expect(vorn(l, false)).toBe(l);
  });
  it("mehr als fünf : fünf, die roten zuerst, sonst die Reihenfolge der Liste ; geöffnet : alle", () => {
    const l = [f(1, "orange"), f(2, "info"), f(3, "orange"), f(4, "orange"), f(5, "orange"), f(6, "orange"), f(7, "rot")];
    expect(vorn(l, false).map((x) => x.id)).toEqual(["f7", "f1", "f3", "f4", "f5"]);
    expect(vorn(l, true)).toBe(l);
    expect(l[0].id).toBe("f1");
  });
});
