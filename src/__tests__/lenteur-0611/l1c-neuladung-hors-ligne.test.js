// ============================================================
//  LENTEUR 06.11 · RELECTURE T3 B-1bis — hors ligne, un vite:preloadError ne
//  recharge pas (hartNeuLaden efface les caches josan-cockpit-* : l'app ne
//  s'ouvrait plus hors ligne). On attend `online` ; la règle ordinaire décide.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const hart = vi.fn();
vi.mock("../../lib/hartNeuLaden.js", () => ({ hartNeuLaden: (...a) => hart(...a) }));
const { installiereChunkNeuladung } = await import("../../lib/neuladung.js");

function fensterDoublure(onLine) {
  const ecoute = {};
  return {
    navigator: { onLine },
    addEventListener: (t, f) => { (ecoute[t] ||= []).push(f); },
    removeEventListener: (t, f) => { ecoute[t] = (ecoute[t] || []).filter((g) => g !== f); },
    feuer: (t, e = {}) => { const l = ecoute[t] || []; if (t === "online") ecoute[t] = []; for (const f of l) f(e); },
    zahl: (t) => (ecoute[t] || []).length,
  };
}
const speicher = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };

beforeEach(() => hart.mockReset());

describe("lenteur B-1bis · neuladung hors ligne", () => {
  it("hors ligne : pas de rechargement, pas de preventDefault ; une seule attente de `online` même après plusieurs erreurs", () => {
    const f = fensterDoublure(false);
    installiereChunkNeuladung({ fenster: f, speicher: speicher(), laeuftEingabe: () => false });
    const e = { preventDefault: vi.fn() };
    f.feuer("vite:preloadError", e); f.feuer("vite:preloadError", e);
    expect(hart).not.toHaveBeenCalled();
    expect(e.preventDefault).not.toHaveBeenCalled();
    expect(f.zahl("online")).toBe(1);
  });
  it("au retour du réseau : la règle ordinaire recharge (une fois)", () => {
    const f = fensterDoublure(false);
    installiereChunkNeuladung({ fenster: f, speicher: speicher(), laeuftEingabe: () => false });
    f.feuer("vite:preloadError", {});
    f.navigator.onLine = true; f.feuer("online");
    expect(hart).toHaveBeenCalledTimes(1);
  });
  it("en ligne : inchangé — rechargement immédiat avec preventDefault", () => {
    const f = fensterDoublure(true);
    installiereChunkNeuladung({ fenster: f, speicher: speicher(), laeuftEingabe: () => false });
    const e = { preventDefault: vi.fn() };
    f.feuer("vite:preloadError", e);
    expect(hart).toHaveBeenCalledTimes(1);
    expect(e.preventDefault).toHaveBeenCalled();
    expect(f.zahl("online")).toBe(0);
  });
});
