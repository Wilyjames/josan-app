// K11 · 23.12.2026 — un calcul par dessin : la même valeur aux deux endroits, une neuve au dessin suivant ou après deux secondes.
import { expect, it, vi } from "vitest";
import { einmalKurz } from "../einmalKurz1223.js";
it("einmalKurz", () => {
  let t = 1000; const f = vi.fn(() => ({ n: t })), a = einmalKurz(f, 2000, () => t), x = a(); t += 1999; expect(a()).toBe(x); expect(f).toHaveBeenCalledTimes(1);
  t += 1; expect(a()).not.toBe(x); expect(f).toHaveBeenCalledTimes(2); t -= 500; a(); expect(f).toHaveBeenCalledTimes(3); einmalKurz(f, 2000, () => t)(); expect(f).toHaveBeenCalledTimes(4);
});
