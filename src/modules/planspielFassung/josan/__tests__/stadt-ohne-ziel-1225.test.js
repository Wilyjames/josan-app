// 25.12.2026 · « Im Digitalen Zwilling zeigen » ohne Ort in der Antwort (Frag Wily im Team): die Stadt geht auf, nicht « Mein Überblick ».
import { describe, it, expect } from "vitest";
import { stadtOeffnen } from "../oeffnen.js";
import { zielLegen, zielSehen, zielErledigt } from "../post.js";
import { MARKE } from "../../einstieg/telefon.js";

const fenster = () => { const f = { rufe: 0, history: { state: { alt: 1 }, pushState(s, _t, u) { this.state = s; f.adresse = u; } }, PopStateEvent: class { constructor(art) { this.type = art; } }, dispatchEvent() { f.rufe += 1; } }; return f; };

describe("Stadt öffnen ohne Ziel", () => {
  it("öffnet den Rahmen der Stadt, und ein altes Ziel bleibt nicht liegen", () => {
    zielLegen({ haus: "fuhrpark" }); const f = fenster();
    expect(stadtOeffnen(null, f)).toBe(true); expect(f.history.state[MARKE]).toBe(true); expect(f.history.state.alt).toBe(1);
    expect(f.adresse).toMatch(/mein_zwilling/); expect(f.rufe).toBe(1); expect(zielSehen()).toBe(null);
  });
  it("mit Ziel wie vorher ; ein unlesbares Ziel öffnet nichts", () => {
    const f = fenster(); expect(stadtOeffnen({ haus: "fuhrpark" }, f)).toBe(true); expect(zielSehen()).toEqual({ haus: "fuhrpark" }); zielErledigt();
    const g = fenster(); expect(stadtOeffnen({ quatsch: 1 }, g)).toBe(false); expect(g.rufe).toBe(0);
  });
});
