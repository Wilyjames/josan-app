// « Zurück » ramène à la carte (réception h98, point 7) : la carte s'écrit dans l'entrée d'historique de la page, et nulle part ailleurs.
import { describe, it, expect } from "vitest";
import { gemerkt, merken, vergessen } from "../rueckkehr.js";
const fenster = (state = null) => { const f = { history: { state, replaceState: (s) => { f.history.state = s; } } }; return f; };

describe("rueckkehr", () => {
  it("merkt die Karte neben dem, was die App dort hält, und vergisst nur sich selbst", () => {
    const f = fenster({ josanOrt: "/mein_zwilling" }); expect(gemerkt(f)).toBe(null);
    merken({ id: "a", alle: true, stufe: "heute" }, f); expect(f.history.state).toEqual({ josanOrt: "/mein_zwilling", znKarte: { id: "a", alle: true, stufe: "heute" } }); expect(gemerkt(f).id).toBe("a");
    vergessen(f); expect(f.history.state).toEqual({ josanOrt: "/mein_zwilling" });
  });
  it("ohne Karte, ohne Fenster, oder ein Verlauf, der sich weigert : nichts bricht", () => {
    const f = fenster(); merken({ id: undefined }, f); expect(f.history.state).toBe(null); expect(gemerkt(undefined)).toBe(null); merken({ id: "a" }, undefined);
    f.history.replaceState = () => { throw new Error("SecurityError"); }; expect(() => merken({ id: "a" }, f)).not.toThrow();
  });
});
