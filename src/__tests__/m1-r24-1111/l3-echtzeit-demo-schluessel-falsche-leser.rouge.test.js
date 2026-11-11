// ============================================================
//  M1.r24 · lot 3 — src/lib/echtzeitAbgleich.js:201-212 (`zieleFuer`)
//  Wortlaut (101) : « OUI — LA GLOBALE DEMO EST MULTI-UTILISATEURS ET EN TEMPS
//  RÉEL » ; (68) « En GLOBALE DEMO, le site entier fonctionne comme en
//  conditions normales ».
//  En démo globale, le magasin écrit sous `demo:<clé>` (lib/storage.js,
//  `echteKey`) et le temps réel annonce CETTE clé (`app_state_signal.key`).
//  `zieleFuer` ne connaît que la clé logique : `demo:state:material` tombe sur
//  l'entrée générée `"demo:"` de la carte et ne relance que Kraftstoff et les
//  notifications — l'écran Material du second navigateur ne se rafraîchit pas.
// ============================================================
import { describe, it, expect } from "vitest";
import { invalidierungFuer, zieleFuer } from "../../lib/echtzeitAbgleich.js";

const sortiert = (l) => l.map((q) => JSON.stringify(q)).sort();

describe("temps réel en démo globale · une clé `demo:<clé>` relance les lecteurs de <clé>", () => {
  for (const k of ["state:material", "state:fuhrpark", "state:verwaltung", "state:unterkunft"]) {
    it(`demo:${k} → les mêmes requêtes que ${k}`, () => {
      const normal = invalidierungFuer({ keys: [k] });
      expect(normal.queryKeys.length, "la clé logique a des lecteurs connus").toBeGreaterThan(0);
      const demo = invalidierungFuer({ keys: ["demo:" + k] });
      expect(sortiert(demo.queryKeys)).toEqual(sortiert(normal.queryKeys));
    });
  }
  it("une clé silencieuse reste silencieuse en démo (présence du plan, toutes les 60 s)", () => {
    expect(zieleFuer("plan:praesenz:2026-W46")).toEqual([]);
    expect(zieleFuer("demo:plan:praesenz:2026-W46")).toEqual([]);
  });
});
