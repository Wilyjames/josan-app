// rev-chat-1111 · V-09 (vidéo MA, relayée par M1.r17b, 11.11.2026) — « Für dich › Gesendet » : tant qu'un Antrag
// n'a pas de résultat, la 3e étape disait « Erledigt ». Le salarié lisait « c'est réglé » alors que rien n'était décidé.
// Tranché (fenêtre chat) : l'étape reste neutre, « Ergebnis » (le nom que la tête du fichier donne à l'étape 3) ;
// avec un résultat, le mot du serveur (Genehmigt, Abgelehnt, Erledigt…), comme avant.
import { describe, it, expect } from "vitest";
import { gesendetKarte } from "../gesendetAnsicht.js";

describe("V-09 · Gesendet : pas de « Erledigt » avant le résultat", () => {
  it("eingereicht / in_pruefung / rueckfrage → 3e étape « Ergebnis »", () => {
    for (const status of ["eingereicht", "in_pruefung", "pruefung", "rueckfrage", "kollege", ""]) {
      const k = gesendetKarte({ id: "a", typ: "urlaub", status, von: "2026-11-16", bis: "2026-11-17" });
      expect(k.schritte[2], status).toBe("Ergebnis");
    }
  });
  it("avec un résultat : le mot du serveur, inchangé", () => {
    expect(gesendetKarte({ id: "a", typ: "urlaub", status: "genehmigt" }).schritte[2]).toBe("Genehmigt");
    expect(gesendetKarte({ id: "a", typ: "sonstige", status: "erledigt" }).schritte[2]).toBe("Erledigt");
  });
});
