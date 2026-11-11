// l-revue-b (11.11.2026) : banc repris de a/parcours-091-1111 (P091-3 = P094-01) — verdi dans src/lib/kollisionsText.js.
import { describe, it, expect } from "vitest";
import { haltZeile, haltGesten } from "../../lib/kollisionsText.js";

const GEPARKT = ["vorab_ohne_ausgangsstand", "ohne_ausgangsstand", "positionell", "liste_ohne_id"];

describe("PARCOURS 091 · le bandeau ne promet pas un envoi automatique pour une saisie garée", () => {
  for (const ursache of GEPARKT) {
    it(`« ${ursache} » : la phrase ne dit pas « automatisch … gesendet »`, () => {
      const e = { key: "plan:week:09.11-15.11.26", grund: "kollision", wartetAufBestaetigung: true, ts: Date.now(), geparkt: { ursache, am: Date.now() } };
      expect(haltGesten(e).senden, "le geste « Prüfen & senden » est bien proposé").toBe(true);
      expect(haltZeile(e).warum).not.toMatch(/automatisch/i);
    });
  }
});
