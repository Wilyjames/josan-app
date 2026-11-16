// PROFILS 1111 · LOHN / BÜRO · axe C — PR-lohn-c-01 (mineur) — banc ROUGE sur 2a8b95bc09.
// Deux Lohnbüro sur le même Vorschuss : A coupe « am 15. abgezogen » ; B, écran périmé, clique aussi.
// La donnée est sauve (une seule coupe), mais B lit « nicht genehmigt (Umgesetzt) — ohne Genehmigung
// wird nichts abgezogen » : faux (le Vorschuss EST genehmigt et déjà coupé). La garde ① passe avant ②.
// Attendu : B apprend que c'est DÉJÀ abgezogen (mois, montant).
import { describe, it, expect } from "vitest";
import { vorschussAbzugFehler } from "../../modules/antraege/timeline.js";

describe("PR-lohn-c-01 — second clic sur un Vorschuss déjà abgezogen", () => {
  const antrag = { id: "v1", typ: "vorschuss", status: "abgezogen", betrag: 300, abzugFaellig: "2026-11-15",
    abzugMonat: "2026-11", abzugBetrag: 300, abzuege: [{ monat: "2026-11", betrag: 300 }] };
  const fehler = vorschussAbzugFehler({ antrag, monat: "2026-11", schonAbgezogen: [{ antragId: "v1", monat: "2026-11", betrag: 300 }] });
  it("refuse (aucune seconde coupe)", () => { expect(fehler).toBeTruthy(); });
  it("dit « bereits … abgezogen », pas « nicht genehmigt »", () => {
    expect(fehler).not.toMatch(/nicht genehmigt/);
    expect(fehler).toMatch(/bereits/);
  });
});
