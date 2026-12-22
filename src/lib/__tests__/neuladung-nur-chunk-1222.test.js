// AU-7.7 · 22.12.2026 — la page ne se recharge que pour un fichier manquant, jamais pour une réponse du serveur.
import { describe, it, expect, vi } from "vitest";
import { installiereChunkNeuladung } from "../neuladung.js";
import { istAntwortDerApp } from "../chunkFehler.js";

const fenster = () => { const l = {}, reload = vi.fn(); return { l, reload, location: { reload }, navigator: { onLine: true }, addEventListener: (t, f) => { l[t] = f; }, sessionStorage: null }; };
const lager = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const feuern = (payload) => {
  const f = fenster(), e = { payload, preventDefault: vi.fn() };
  installiereChunkNeuladung({ fenster: f, speicher: lager(), laeuftEingabe: () => false });
  f.l["vite:preloadError"](e);
  return { neu: f.reload.mock.calls.length, verschluckt: e.preventDefault.mock.calls.length };
};

describe("vite:preloadError", () => {
  it("refus du serveur : pas de rechargement, l'erreur va à l'appelant", () => {
    for (const p of [new Error("Keine Berechtigung — das Verbandbuch lesen nur Verwaltung und Lohn"), { code: "42501", message: "Keine Berechtigung" }, Object.assign(new Error("Nicht gelesen"), { name: "BefehlFehler" })])
      expect(feuern(p)).toEqual({ neu: 0, verschluckt: 0 });
  });
  it("fichier manquant, style manquant, erreur du moteur, détail absent : un rechargement, comme avant", () => {
    for (const p of [new TypeError("Failed to fetch dynamically imported module: https://x/assets/a.js"), new TypeError("Importing a module script failed."), new Error("Unable to preload CSS for /assets/a.css"),
      new SyntaxError("The requested module './a.js' does not provide an export named 'x'"), new TypeError("Failed to fetch"), undefined])
      expect(feuern(p)).toEqual({ neu: 1, verschluckt: 1 });
  });
  it("sans message : la règle d'avant", () => { expect([istAntwortDerApp(null), istAntwortDerApp({}), istAntwortDerApp("x")]).toEqual([false, false, false]); });
});
