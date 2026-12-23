// 23.12.2026 — deux paquets enveloppent la même pastille (ville-terrain, ville-modi). Avant : à la lecture suivante, ville-terrain s'enveloppait encore,
// et les deux s'appelaient en rond (« Maximum call stack size exceeded », le dessin de la ville s'arrêtait au retour d'un autre écran).
import { describe, it, expect, vi } from "vitest";
import { etiketten } from "../../ville-terrain/karte.js";
import { chipUm } from "../stadt.jsx";

describe("la pastille de la ville", () => {
  for (const [name, reihe] of [["Terrain, puis Modi", [etiketten, chipUm]], ["Modi, puis Terrain", [chipUm, etiketten]]]) {
    it(`${name} : après trois lectures, un seul appel de la pastille d'origine, sans fin en rond`, () => {
      const urform = vi.fn(), PL = { app: { chip: Object.assign(urform, { vp: true }) } };
      for (let i = 0; i < 3; i += 1) reihe.forEach((f) => f(PL));
      const einmal = PL.app.chip; PL.app.chip("g1", {}, { name: "x", zeilen: [] }); expect(urform).toHaveBeenCalledTimes(1);
      expect(einmal.vt && einmal.vp).toBe(true); reihe.forEach((f) => f(PL)); expect(PL.app.chip).toBe(einmal);
    });
  }
});
