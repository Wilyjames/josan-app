// ============================================================
//  AU-5.7 · 22.12.2026 (K3) — une lecture refusée ne recharge pas l'app.
//  Vite lance `vite:preloadError` pour toute erreur de `import(…).then(…)` :
//  seul un fichier manquant doit recharger la page.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const hart = vi.fn();
vi.mock("../hartNeuLaden.js", () => ({ hartNeuLaden: (...a) => hart(...a) }));
const { installiereChunkNeuladung, istDateiFehler } = await import("../neuladung.js");

/** Le même geste que l'enveloppe de Vite : événement, puis l'erreur rendue si personne ne la retient. */
function banc({ onLine = true } = {}) {
  const hoerer = {}, m = {};
  const fenster = { navigator: { onLine }, addEventListener: (t, f) => { (hoerer[t] ||= []).push(f); }, removeEventListener: () => {} };
  installiereChunkNeuladung({ fenster, speicher: { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }, laeuftEingabe: () => false });
  const vorladen = (arbeit) => arbeit().catch((payload) => {
    const e = { payload, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
    for (const f of hoerer["vite:preloadError"]) f(e);
    if (!e.defaultPrevented) throw payload;
  });
  return { vorladen, hoerer, marken: m };
}
beforeEach(() => hart.mockReset());

describe("AU-5.7 · ce qui recharge la page", () => {
  it("lecture refusée : pas de rechargement, l'erreur arrive à celui qui lit, la marque reste libre", async () => {
    const b = banc();
    await expect(b.vorladen(async () => { throw new Error("Nicht freigegeben."); })).rejects.toThrow("Nicht freigegeben.");
    expect(hart).not.toHaveBeenCalled();
    expect(b.marken).toEqual({});
  });
  it("lecture tombée sans réseau : rien n'est mis en attente pour plus tard", async () => {
    const b = banc({ onLine: false });
    await expect(b.vorladen(async () => { throw new TypeError("Failed to fetch"); })).rejects.toThrow("Failed to fetch");
    expect(b.hoerer.online).toBeUndefined();
  });
  it("fichier manquant après une mise à jour : la page se recharge toujours, une fois", async () => {
    const b = banc();
    const weg = async () => { throw new TypeError("Failed to fetch dynamically imported module: https://x/assets/a-1.js"); };
    await b.vorladen(weg);
    expect(hart).toHaveBeenCalledTimes(1);
    await expect(b.vorladen(weg)).rejects.toThrow("dynamically imported");
    expect(hart).toHaveBeenCalledTimes(1);
  });
  it.each([
    ["Failed to fetch dynamically imported module: /assets/a.js", true],
    ["error loading dynamically imported module: /assets/a.js", true],
    ["Importing a module script failed.", true],
    ["Unable to preload CSS for /assets/a.css", true],
    ["The requested module './b.js' does not provide an export named 'x'", true],
    ["Importing binding name 'x' is not found.", true],
    ["Nicht freigegeben.", false],
    ["Load failed", false],
    ["Cannot read properties of undefined (reading 'id')", false],
  ])("%s → %s", (text, soll) => expect(istDateiFehler(new Error(text))).toBe(soll));
  it("sans erreur jointe : comme avant", () => { expect(istDateiFehler(undefined)).toBe(true); });
});
