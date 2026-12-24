// MA-TELEFON 23.12.2026 — changer d'onglet remonte en haut, une fois ; un simple redessin ne bouge pas la page. (Pas de jsdom ici : crochets simulés.)
import { it, expect, vi, afterEach } from "vitest";
const ref = { current: undefined, da: false };
vi.mock("react", () => ({ useRef: (v) => { if (!ref.da) { ref.da = true; ref.current = v; } return ref; }, useLayoutEffect: (f) => f() }));
const { useReiterOben, useSeiteOben } = await import("../reiterOben.js");
afterEach(() => vi.unstubAllGlobals());
it("onglet neuf → haut ; premier affichage et redessin → rien", () => {
  const scrollTo = vi.fn(); vi.stubGlobal("window", { scrollTo });
  useReiterOben("heute"); useReiterOben("heute"); expect(scrollTo).not.toHaveBeenCalled();
  useReiterOben("plan"); useReiterOben("plan"); expect(scrollTo).toHaveBeenCalledTimes(1); expect(scrollTo.mock.calls[0][0]).toEqual({ top: 0, behavior: "instant" });
});
it("au bureau (A1, 24.12) : une autre page → en haut ; « Zurück » rend la hauteur d'avant, jamais contre la main", async () => {
  vi.useFakeTimers(); const h = {}, w = { scrollY: 0, addEventListener: (a, f) => { h[a] = f; }, removeEventListener: () => {}, scrollTo: vi.fn(({ top }) => { w.scrollY = Math.min(top, w.max); }), max: 5000 };
  vi.stubGlobal("window", w); vi.resetModules(); const { seiteWechseln } = await import("../reiterOben.js"); expect(typeof useSeiteOben).toBe("function");
  w.scrollY = 700; h.scroll(); w.scrollY = 3157;   // le navigateur a déjà déplacé la page
  seiteWechseln("lage", "antr"); expect(w.scrollY).toBe(0);
  h.popstate(); w.max = 300; seiteWechseln("antr", "lage"); expect(w.scrollY).toBe(300); w.max = 5000; vi.advanceTimersByTime(100); expect(w.scrollY).toBe(700);
  w.scrollY = 0; vi.advanceTimersByTime(50); expect(w.scrollY).toBe(700);   // le navigateur glisse vers sa propre hauteur : la nôtre tient
  vi.advanceTimersByTime(3000); h.scroll(); seiteWechseln("lage", "antr"); h.popstate(); h.click(); seiteWechseln("antr", "plan"); expect(w.scrollY).toBe(0); seiteWechseln("plan", "antr");   // un clic juste après : en haut
  h.popstate(); w.max = 300; seiteWechseln("antr", "lage"); h.wheel(); w.max = 5000; vi.advanceTimersByTime(500); expect(w.scrollY).toBe(300);
  vi.useRealTimers();
});
