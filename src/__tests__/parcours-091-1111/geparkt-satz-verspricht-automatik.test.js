// ROUGE VOULU : une saisie GARÉE (attend « Prüfen & senden » ou « Verwerfen ») est annoncée
// « deine Eingabe wird automatisch zusammengeführt und gesendet » — elle ne part JAMAIS seule.
// — à verdir par la correction dans src/lib/kollisionsText.js (haltZeile :218, phrases des causes garées).
//
// PARCOURS 091 (Administrator · Wochenplan), 11.11.2026 : bandeau lu au navigateur après le faux
// conflit de plan-vorab-falsche-kollision.rouge.test.js — « Wochenplan 09.11-15.11.26 · Jemand
// anderes hat inzwischen gespeichert — deine Eingabe wird automatisch zusammengeführt und
// gesendet. · ✕ Verwerfen · Prüfen & senden » ; rien n'est parti tant que le bouton n'a pas été pressé.
import { describe, it, expect } from "vitest";
import { haltZeile, haltGesten } from "../../lib/kollisionsText.js";

// Les causes de garage de storage.js h2ParkGrund (:2985-2991) qui ne sont ni « compte » ni « trop gros ».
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
