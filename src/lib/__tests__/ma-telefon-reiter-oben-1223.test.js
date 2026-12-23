// MA-TELEFON 23.12.2026 — changer d'onglet remonte en haut, une fois ; un simple redessin ne bouge pas la page. (Pas de jsdom ici : crochets simulés.)
import { it, expect, vi, afterEach } from "vitest";
const ref = { current: undefined, da: false };
vi.mock("react", () => ({ useRef: (v) => { if (!ref.da) { ref.da = true; ref.current = v; } return ref; }, useLayoutEffect: (f) => f() }));
const { useReiterOben } = await import("../reiterOben.js");
afterEach(() => vi.unstubAllGlobals());
it("onglet neuf → haut ; premier affichage et redessin → rien", () => {
  const scrollTo = vi.fn(); vi.stubGlobal("window", { scrollTo });
  useReiterOben("heute"); useReiterOben("heute"); expect(scrollTo).not.toHaveBeenCalled();
  useReiterOben("plan"); useReiterOben("plan"); expect(scrollTo).toHaveBeenCalledTimes(1); expect(scrollTo.mock.calls[0][0]).toEqual({ top: 0, behavior: "instant" });
});
