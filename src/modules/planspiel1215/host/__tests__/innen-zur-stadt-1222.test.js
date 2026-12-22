// PLANSPIEL 1222 · AU-6.5 : « Auf der Karte zeigen » prévient la ville (zu de la couche), sinon la couche vide bloque tous les clics.
import { describe, it, expect, vi } from "vitest";
import * as INVERSE from "../pied1221/konzeptInverse.js";
import * as KRISE from "../pied1221/konzeptKrise.js";

describe("« Auf der Karte zeigen »", () => {
  for (const [name, pied] of [["Der Zwilling", INVERSE], ["Störungen", KRISE]]) {
    it(`${name} : passe par zu() de la couche ouverte, une seule fois`, () => {
      const zu = vi.fn(), schliessen = vi.fn();
      pied.dazu({ _innenSchicht: { props: { zu } }, innen: { schliessen } }).zurStadt();
      expect(zu).toHaveBeenCalledTimes(1); expect(schliessen).not.toHaveBeenCalled();
    });
    it(`${name} : sans couche connue, le pont ; sans app, rien ne lève`, () => {
      const schliessen = vi.fn(); pied.dazu({ innen: { schliessen } }).zurStadt(); expect(schliessen).toHaveBeenCalledTimes(1);
      expect(() => pied.dazu(null).zurStadt()).not.toThrow();
    });
  }
});
