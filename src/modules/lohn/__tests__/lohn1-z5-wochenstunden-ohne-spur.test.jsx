// 11.11.2026 · c-lohn1 (boîte c-lohn2 reprise) — Z5 côté écran : une saisie hors bornes (200 h/Woche) est
// refusée par `wochenstundenSetzen` ; l'écran ne doit ni réécrire les Stammdaten ni tracer un changement qui
// n'a pas eu lieu. Sans DOM : `useState` simulé, on presse « Übernehmen » par son onClick. Monde fictif.
import { describe, it, expect, vi } from "vitest";

const etat = vi.hoisted(() => ({ werte: [] }));
vi.mock("react", async (orig) => {
  const echt = await orig();
  return { ...echt, useState: (init) => [etat.werte.length ? etat.werte.shift() : init, () => {}] };
});
const { default: VertragsWochenstunden } = await import("../components/VertragsWochenstunden.jsx");
const { wochenstundenSetzen } = await import("../vertragsWochen.js");

const finde = (el, testid) => {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const r = finde(x, testid); if (r) return r; } return null; }
  if (el.props && el.props["data-testid"] === testid) return el;
  return el.props ? finde(el.props.children, testid) : null;
};
const druecken = (sd, stunden) => {
  const setStammdaten = vi.fn(), journal = vi.fn();
  etat.werte = ["m1", stunden, "2026-09-01"];
  const el = VertragsWochenstunden({ sd, setStammdaten, journal, standard: null });
  finde(el, "vws-uebernehmen").props.onClick();
  return { setStammdaten, journal };
};
const SD = wochenstundenSetzen({ mitarbeiter: [{ id: "m1", name: "Testa Muster" }] }, "m1", "2026-09-01", 38);

describe("Z5 · écran", () => {
  it("200 h/Woche : refusé → ni Stammdaten ni trace", () => {
    const { setStammdaten, journal } = druecken(SD, "200");
    expect(setStammdaten).not.toHaveBeenCalled();
    expect(journal).not.toHaveBeenCalled();
  });
  it("témoin : 39 h/Woche → écrit et tracé", () => {
    const { setStammdaten, journal } = druecken(SD, "39");
    expect(setStammdaten).toHaveBeenCalledTimes(1);
    expect(journal).toHaveBeenCalledTimes(1);
  });
});
