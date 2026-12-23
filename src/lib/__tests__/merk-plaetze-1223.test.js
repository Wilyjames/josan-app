// 23.12 (C2) · merkPlaetze : partagé seulement pour les mêmes entrées, les mêmes interrupteurs, le même jour.
import { describe, it, expect, afterEach, vi } from "vitest";
import { merkPlaetze } from "../merkPlaetze1223.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { einsatzWeltGeaendert } from "../einsatzWelt.js";

afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });
describe("merkPlaetze", () => {
  it("mêmes objets → le même résultat ; un autre objet, même égal → recalcul", () => {
    const m = merkPlaetze(2), a = { x: 1 }; let n = 0; const r = () => ({ n: ++n });
    expect(m([a, 1], r)).toBe(m([a, 1], r)); expect(n).toBe(1);
    m([{ x: 1 }, 1], r); m([a, 2], r); expect(n).toBe(3);
  });
  it("deux places : la plus ancienne s'en va", () => {
    const m = merkPlaetze(2); let n = 0; const r = () => ++n;
    m([1], r); m([2], r); m([1], r); m([3], r); m([1], r); expect(n).toBe(3); m([2], r); expect(n).toBe(4);
  });
  it("un interrupteur, un réglage du plan ou le jour suivant refont le calcul", () => {
    vi.useFakeTimers({ now: new Date("2026-12-23T12:00:00Z") });
    const m = merkPlaetze(2); let n = 0, k = { a: "an" }; const r = () => ++n; schalterLeserSetzen(() => ({ ...k }));
    m([1], r); m([1], r); expect(n).toBe(1);
    k = { a: "aus" }; m([1], r); expect(n).toBe(2);
    einsatzWeltGeaendert("merkProbe1223", { v: Math.random() }); m([1], r); expect(n).toBe(3);
    vi.setSystemTime(new Date("2026-12-23T23:30:00Z")); m([1], r); expect(n).toBe(4);   // 00:30 à Berlin
  });
  it("un calcul qui lève n'est pas retenu", () => {
    const m = merkPlaetze(2); expect(() => m([1], () => { throw new Error("x"); })).toThrow(); expect(m([1], () => 7)).toBe(7);
  });
});
