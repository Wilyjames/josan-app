// ============================================================
//  §14.3 VERSIONNEMENT — Konzept Optimierung 08.08 :
//  « conflit → Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie
//    die neue Version. »
//
//  Le compare-and-swap et les dix reprises existaient déjà — et font
//  mieux que le concept ne demande : la mutation est REJOUÉE sur l'état
//  frais, donc l'utilisateur ne voit rien et ne perd rien. Ce banc tient
//  le dernier maillon : quand la reprise renonce vraiment, ce qui
//  s'affiche est une phrase, pas une erreur technique.
// ============================================================
import { describe, it, expect } from "vitest";
import { istKollision, KOLLISION_MELDUNG, schreibFehlerText } from "../lib/storage.js";

describe("§14.3 — ce que l'utilisateur lit quand deux écrans se percutent", () => {
  const kollision = Object.assign(new Error("409 version mismatch"), { kollision: true });

  it("une collision se reconnaît à son drapeau, pas à son texte", () => {
    expect(istKollision(kollision)).toBe(true);
    expect(istKollision(new Error("409 version mismatch")),
      "un message qui ressemble ne suffit pas").toBe(false);
    expect(istKollision(null)).toBe(false);
  });

  it("la phrase du concept, mot pour mot", () => {
    expect(KOLLISION_MELDUNG)
      .toBe("Daten wurden zwischenzeitlich geändert. Bitte prüfen Sie die neue Version.");
    expect(schreibFehlerText(kollision)).toBe(KOLLISION_MELDUNG);
  });

  it("un VRAI bug garde son message — on ne masque pas ce qu'on doit corriger", () => {
    expect(schreibFehlerText(new Error("Menge muss größer 0 sein")))
      .toBe("Menge muss größer 0 sein");
  });

  it("une erreur muette dit au moins que ça n'a pas été enregistré", () => {
    expect(schreibFehlerText(null)).toBe("Speichern fehlgeschlagen");
    expect(schreibFehlerText({})).toBe("Speichern fehlgeschlagen");
  });
});
