// rev-mateam (N1, reste de l'audit) : useBreit créait un MediaQueryList neuf à chaque rendu — l'effet (deps [mq]) se
// désabonnait et se réabonnait à chaque rendu de Team. Maintenant : une requête et un abonnement par montage.
import { describe, it, expect, vi } from "vitest";

// mini moteur de hooks : état et effets gardés d'un rendu à l'autre (un seul composant)
const H = { i: 0, st: [], fx: [] };
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R,
    useState: (init) => { const k = H.i++; if (!(k in H.st)) H.st[k] = typeof init === "function" ? init() : init; return [H.st[k], (v) => { H.st[k] = v; }]; },
    useEffect: (f, deps) => { const k = H.i++; const alt = H.fx[k]; if (!alt || !deps || deps.some((d, j) => d !== alt.deps[j])) { if (alt && alt.aus) alt.aus(); H.fx[k] = { deps, aus: f() }; } } };
});
const { useBreit } = await import("../../modules/maTeamB1/teamBreit.js");
const useRendu = () => { H.i = 0; return useBreit("(min-width: 1024px)"); };

describe("rev-mateam N1 · useBreit", () => {
  it("trois rendus : un matchMedia, un abonnement, aucun désabonnement", () => {
    const abo = { an: 0, aus: 0 };
    globalThis.window = { matchMedia: vi.fn(() => ({ matches: true, addEventListener: () => abo.an++, removeEventListener: () => abo.aus++ })) };
    useRendu(); useRendu();
    expect(useRendu()).toBe(true);
    expect(window.matchMedia).toHaveBeenCalledTimes(1);
    expect(abo).toEqual({ an: 1, aus: 0 });
    delete globalThis.window;
  });
});
