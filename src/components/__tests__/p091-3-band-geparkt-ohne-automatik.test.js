// P091-3 (part composant, M1.r17b ; parcours 091) — le bandeau disait, pour une saisie GARÉE, la phrase du grund
// « kollision » : « … wird automatisch zusammengeführt und gesendet », alors qu'elle ne part jamais seule.
// La phrase vient désormais de la ligne de l'entrée (`haltZeile(x).warum`, kollisionsText.js, P094-01).
// Rouge avant (la ligne du bandeau ne lisait que `gruende` → haltGrundSatz), vert après.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { haltZeile, haltGrundSatz } from "../../lib/kollisionsText.js";

const LEISTE = readFileSync(new URL("../OfflineLeiste.jsx", import.meta.url), "utf8");
const satzZeile = (halt, gruende) => (halt.length ? [...new Set(halt.map((x) => haltZeile(x).warum))].join(" ") : gruende.map((g) => haltGrundSatz(g)).join(" "));

describe("P091-3 · le bandeau ne promet pas d'envoi automatique pour une saisie garée", () => {
  it("la ligne « warten auf dein OK » lit la phrase de chaque entrée (haltZeile), pas seulement le grund", () => {
    expect(LEISTE).toContain('</b> {halt.length ? [...new Set(halt.map((x) => haltZeile(x).warum))].join(" ") : gruende.map((g) => haltGrundSatz(g)).join(" ")}');
    expect(LEISTE).not.toContain('</b> {gruende.map((g) => haltGrundSatz(g)).join(" ")}');
  });
  for (const ursache of ["vorab_ohne_ausgangsstand", "ohne_ausgangsstand", "positionell", "liste_ohne_id", "konto_rueckkehr"]) {
    it(`« ${ursache} » : pas de « automatisch »`, () => {
      const e = { key: "plan:week:09.11-15.11.26", grund: "kollision", wartetAufBestaetigung: true, ts: Date.now(), geparkt: { ursache, am: Date.now() } };
      expect(satzZeile([e], ["kollision"])).not.toMatch(/automatisch/i);
    });
  }
});
